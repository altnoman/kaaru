import NextAuth, { CredentialsSignin, type DefaultSession } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import GitHub from "next-auth/providers/github"
import { cookies } from "next/headers"

import { log } from "@/lib/server/activity"
import { cleared, failed, locked } from "@/lib/server/attempts"
import { one } from "@/lib/server/db"
import { verifyPassword, verifySigned } from "@/lib/server/secrets"
import { checkCode } from "@/lib/server/totp"
import { createUser, findByIdentifier, getUser, updateUser, type UserRow } from "@/lib/server/users"
import { verifyAuthentication } from "@/lib/server/webauthn"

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
/** Set while a signed-in person links GitHub, so GitHub joins their account instead of making one. */
export const LINK_COOKIE = "kaaru-link"

const asUser = (u: UserRow) => ({ id: u.id, name: `${u.first_name} ${u.last_name}`.trim() })

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 30 },
  pages: { signIn: "/sign-in", error: "/sign-in" },
  providers: [
    GitHub({ clientId: process.env.GITHUB_CLIENT_ID, clientSecret: process.env.GITHUB_CLIENT_SECRET }),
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
      if (account?.provider !== "github") return true
      const gid = String(profile?.id ?? "")
      if (!gid) return false
      const link = verifySigned<{ uid: string }>((await cookies()).get(LINK_COOKIE)?.value, "link")
      if (link) {
        const owner = await one<{ id: string }>("SELECT id FROM users WHERE github_id = ?", [gid])
        if (owner && owner.id !== link.uid) return "/account?github=taken"
      }
      return true
    },
    async jwt({ token, user, account, profile }) {
      if (account?.provider === "github" && profile) {
        const gid = String(profile.id)
        const login = String(profile.login ?? "")
        const jar = await cookies()
        const link = verifySigned<{ uid: string }>(jar.get(LINK_COOKIE)?.value, "link")
        jar.delete(LINK_COOKIE)
        if (link) {
          await updateUser(link.uid, { github_id: gid, github_login: login })
          await log(link.uid, "github-linked", { login })
          token.uid = link.uid
        } else {
          const existing = await one<UserRow>("SELECT * FROM users WHERE github_id = ?", [gid])
          if (existing) {
            if (existing.github_login !== login) await updateUser(existing.id, { github_login: login })
            await log(existing.id, "signed-in", { method: "github" })
            token.uid = existing.id
          } else {
            const [first, ...rest] = String(profile.name || login).trim().split(/\s+/)
            const email = typeof profile.email === "string" ? profile.email.toLowerCase() : null
            const taken = email ? await one("SELECT id FROM users WHERE email = ?", [email]) : null
            const id = await createUser({ firstName: first || login, lastName: rest.join(" "), email: taken ? null : email, githubId: gid, githubLogin: login })
            await log(id, "signed-up", { method: "github", login })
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
