import NextAuth, { CredentialsSignin, type DefaultSession } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import GitHub from "next-auth/providers/github"
import Google from "next-auth/providers/google"
import { cookies } from "next/headers"

import { log } from "@/lib/server/activity"
import { cleared, failed, locked } from "@/lib/server/attempts"
import { one } from "@/lib/server/db"
import { verifyPassword, verifySigned } from "@/lib/server/secrets"
import { checkCode } from "@/lib/server/totp"
import { createUser, findByIdentifier, getUser, updateUser, type UserRow } from "@/lib/server/users"
import { verifyAuthentication } from "@/lib/server/webauthn"
import { LINK_COOKIE } from "@/lib/server/link"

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

/** Google signs in only once its keys are set, so the button and provider appear together. */
export const googleReady = () => !!(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET)

type OAuth = "github" | "google"
const isOAuth = (p: string | undefined): p is OAuth => p === "github" || p === "google"
const COLUMN = { github: "github_id", google: "google_id" } as const

/** Who the provider says this is. An email counts only when the provider has verified it. */
function identity(provider: OAuth, p: Record<string, unknown>) {
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "")
  if (provider === "google") {
    const email = p.email_verified === true ? str(p.email).toLowerCase() : ""
    const name = str(p.name) || email.split("@")[0] || "Kaaru"
    return {
      id: str(p.sub),
      email: email || null,
      first: str(p.given_name) || name.split(/\s+/)[0],
      last: str(p.given_name) ? str(p.family_name) : name.split(/\s+/).slice(1).join(" "),
      fields: { google_id: str(p.sub), google_email: email || null },
      detail: { email },
    }
  }
  const login = str(p.login)
  const [first, ...rest] = (str(p.name) || login).split(/\s+/)
  return {
    id: p.id == null ? "" : String(p.id),
    email: str(p.email).toLowerCase() || null,
    first: first || login,
    last: rest.join(" "),
    fields: { github_id: p.id == null ? "" : String(p.id), github_login: login },
    detail: { login },
  }
}

async function linkFor(provider: OAuth) {
  const link = verifySigned<{ uid: string; provider?: string }>((await cookies()).get(LINK_COOKIE)?.value, "link")
  return link && (link.provider ?? "github") === provider ? link : null
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  pages: { signIn: "/sign-in", error: "/sign-in" },
  providers: [
    GitHub({ clientId: process.env.GITHUB_CLIENT_ID, clientSecret: process.env.GITHUB_CLIENT_SECRET }),
    ...(googleReady() ? [Google({ clientId: process.env.AUTH_GOOGLE_ID, clientSecret: process.env.AUTH_GOOGLE_SECRET })] : []),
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
      const owner = await one<{ id: string }>(`SELECT id FROM users WHERE ${COLUMN[provider]} = ?`, [who.id])
      const link = await linkFor(provider)
      if (link) return owner && owner.id !== link.uid ? `/account?${provider}=taken` : true
      if (owner) return true
      // A new account from GitHub or Google. If its email already has a Kaaru account, that person
      // signs in first and adds the provider from Account: matching on email alone could hand an
      // account to whoever controls a provider login with the same address.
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
          await updateUser(link.uid, who.fields)
          await log(link.uid, `${provider}-linked`, who.detail)
          token.uid = link.uid
        } else {
          const existing = await one<UserRow>(`SELECT * FROM users WHERE ${COLUMN[provider]} = ?`, [who.id])
          if (existing) {
            await updateUser(existing.id, who.fields)
            await log(existing.id, "signed-in", { method: provider })
            token.uid = existing.id
          } else {
            const id = await createUser({
              firstName: who.first,
              lastName: who.last,
              email: who.email,
              ...(provider === "github"
                ? { githubId: who.id, githubLogin: who.fields.github_login }
                : { googleId: who.id, googleEmail: who.fields.google_email }),
            })
            await log(id, "signed-up", { method: provider, ...who.detail })
            token.uid = id
          }
        }
      } else if (user?.id) {
        token.uid = user.id
      }
      return token
    },
    session({ session, token }) {
      if (token.uid) session.user.id = String(token.uid)
      return session
    },
  },
})
