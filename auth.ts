import NextAuth, { CredentialsSignin, type DefaultSession } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import GitHub from "next-auth/providers/github"
import Discord from "next-auth/providers/discord"
import Facebook from "next-auth/providers/facebook"
import GitLab from "next-auth/providers/gitlab"
import Google from "next-auth/providers/google"
import LinkedIn from "next-auth/providers/linkedin"
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id"
import Twitter from "next-auth/providers/twitter"
import { cookies } from "next/headers"

import { log } from "@/lib/server/activity"
import { cleared, failed, locked } from "@/lib/server/attempts"
import { one } from "@/lib/server/db"
import { verifyPassword, verifySigned } from "@/lib/server/secrets"
import { checkCode } from "@/lib/server/totp"
import { createUser, findByIdentifier, getUser, type UserRow } from "@/lib/server/users"
import { verifyAuthentication } from "@/lib/server/webauthn"
import { LINK_COOKIE } from "@/lib/server/link"
import { attach, ownerOf } from "@/lib/server/identities"
import { identity, oauthKeys, oauthReady } from "@/lib/server/oauth"
import { isOAuth, type OAuthId } from "@/lib/oauth-providers"

declare module "next-auth" {
  interface Session {
    user: { id: string } & DefaultSession["user"]
  }
}

class Locked extends CredentialsSignin {
  code = "locked"
}
class Wrong extends CredentialsSignin {
  code = "wrong"
}

/** A short-lived pass made by the server right after sign-up or a password reset. */
export const TICKET = "ticket"

const asUser = (u: UserRow) => ({ id: u.id, name: `${u.first_name} ${u.last_name}`.trim() })

async function linkFor(provider: OAuthId) {
  const link = verifySigned<{ uid: string; provider?: string }>((await cookies()).get(LINK_COOKIE)?.value, "link")
  return link && (link.provider ?? "github") === provider ? link : null
}

// Only the profile fields Kaaru reads. Microsoft's default also downloads a photo into the token.
const minimal = (id: unknown, name: unknown, email: unknown) => ({ id: String(id ?? ""), name: typeof name === "string" ? name : null, email: typeof email === "string" ? email : null })

/** Every sign-in service whose keys are set. */
function oauthProviders() {
  const on = (p: OAuthId) => oauthReady(p)
  return [
    on("github") && GitHub(oauthKeys("github")),
    on("google") && Google(oauthKeys("google")),
    on("microsoft-entra-id") && MicrosoftEntraID({ ...oauthKeys("microsoft-entra-id"), profile: (p) => minimal(p.sub, p.name, p.email) }),
    on("linkedin") && LinkedIn(oauthKeys("linkedin")),
    on("facebook") && Facebook(oauthKeys("facebook")),
    on("twitter") && Twitter(oauthKeys("twitter")),
    on("discord") && Discord({ ...oauthKeys("discord"), profile: (p) => minimal(p.id, p.global_name ?? p.username, p.email) }),
    on("gitlab") && GitLab(oauthKeys("gitlab")),
  ].filter((x) => !!x)
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  pages: { signIn: "/sign-in", error: "/sign-in" },
  providers: [
    ...oauthProviders(),
    Credentials({
      id: "password",
      credentials: { identifier: {}, password: {}, country: {} },
      async authorize(c) {
        const identifier = String(c.identifier ?? "")
        const key = `pw:${identifier.trim().toLowerCase()}`
        if (await locked(key)) throw new Locked()
        const u = await findByIdentifier(identifier, String(c.country ?? ""))
        if (!u || !(await verifyPassword(String(c.password ?? ""), u.password_hash))) {
          await failed(key)
          if (u) await log(u.id, "sign-in-failed", { method: "password" })
          throw new Wrong()
        }
        await cleared(key)
        await log(u.id, "signed-in", { method: "password" })
        return asUser(u)
      },
    }),
    Credentials({
      id: "passkey",
      credentials: { response: {} },
      async authorize(c) {
        try {
          const uid = await verifyAuthentication("sign-in", JSON.parse(String(c.response ?? "")))
          const u = uid ? await getUser(uid) : null
          if (!u) throw new Wrong()
          await log(u.id, "signed-in", { method: "passkey" })
          return asUser(u)
        } catch (e) {
          if (e instanceof CredentialsSignin) throw e
          throw new Wrong()
        }
      },
    }),
    Credentials({
      id: "totp",
      credentials: { identifier: {}, code: {}, country: {} },
      async authorize(c) {
        const identifier = String(c.identifier ?? "")
        const key = `totp:${identifier.trim().toLowerCase()}`
        if (await locked(key)) throw new Locked()
        const u = await findByIdentifier(identifier, String(c.country ?? ""))
        if (!u || !u.totp_enabled || !checkCode(u.totp_secret, String(c.code ?? ""))) {
          await failed(key)
          if (u) await log(u.id, "sign-in-failed", { method: "authenticator" })
          throw new Wrong()
        }
        await cleared(key)
        await log(u.id, "signed-in", { method: "authenticator" })
        return asUser(u)
      },
    }),
    Credentials({
      id: TICKET,
      credentials: { ticket: {} },
      async authorize(c) {
        const t = verifySigned<{ uid: string }>(String(c.ticket ?? ""), TICKET)
        const u = t ? await getUser(t.uid) : null
        if (!u) throw new Wrong()
        return asUser(u)
      },
    }),
  ],
  events: {
    async signOut(message) {
      const uid = "token" in message ? message.token?.uid : null
      if (uid) await log(String(uid), "signed-out")
    },
  },
  callbacks: {
    async signIn({ account, profile }) {
      const provider = account?.provider
      if (!isOAuth(provider)) return true
      const who = identity(provider, (profile ?? {}) as Record<string, unknown>)
      if (!who.id) return false
      const owner = await ownerOf(provider, who.id)
      const link = await linkFor(provider)
      if (link) return owner && owner !== link.uid ? `/account?taken=${provider}` : true
      if (owner) return true
      // A new account from a service. If its email already has a Kaaru account, that person signs
      // in first and adds the service from Account: matching on email alone could hand an account
      // to whoever controls a login with the same address.
      if (who.email && (await one("SELECT id FROM users WHERE email = ?", [who.email]))) return `/sign-in?error=email-taken&provider=${provider}`
      return true
    },
    async jwt({ token, user, account, profile }) {
      const provider = account?.provider
      if (isOAuth(provider) && profile) {
        const who = identity(provider, profile as Record<string, unknown>)
        const jar = await cookies()
        const link = await linkFor(provider)
        jar.delete(LINK_COOKIE)
        if (link) {
          await attach(link.uid, provider, who.id, who.label)
          await log(link.uid, "account-linked", { provider, label: who.label })
          token.uid = link.uid
        } else {
          const existing = await ownerOf(provider, who.id)
          if (existing) {
            await attach(existing, provider, who.id, who.label)
            await log(existing, "signed-in", { method: provider })
            token.uid = existing
          } else {
            const id = await createUser({ firstName: who.first, lastName: who.last, email: who.email })
            await attach(id, provider, who.id, who.label)
            await log(id, "signed-up", { method: provider, label: who.label })
            token.uid = id
          }
        }
      } else if (user?.id) {
        token.uid = user.id
      }
      // The cookie carries only the account id; names, emails and pictures come from /api/me.
      delete token.name
      delete token.email
      delete token.picture
      return token
    },
    session({ session, token }) {
      if (token.uid) session.user.id = String(token.uid)
      return session
    },
  },
})
