"use server"

import { cookies } from "next/headers"
import { z } from "zod"
import type { RegistrationResponseJSON } from "@simplewebauthn/server"

import { normalizeAvatar } from "@/lib/avatar"
import { log } from "@/lib/server/activity"
import { run } from "@/lib/server/db"
import { hashPassword, sign, verifyPassword, verifySigned } from "@/lib/server/secrets"
import { currentUser } from "@/lib/server/session"
import { checkCode, newAuthenticator } from "@/lib/server/totp"
import {
  getPasskeys,
  isEmail,
  isUniqueError,
  normalizeEmail,
  normalizePhone,
  signInMethodCount,
  updateUser,
  usernameProblem,
  type UserRow,
} from "@/lib/server/users"
import { LINK_COOKIE } from "@/lib/server/link"
import { registrationOptions, storePasskey, verifyRegistration } from "@/lib/server/webauthn"
import { lastNameField, nameField, passwordField, problem, type Result } from "./validate"

const SIGN_IN_FIRST = { ok: false as const, error: "Your session ended. Sign in again." }
const LAST_WAY = "This is your last way to sign in. Add another one first, so you can't get locked out."
const TOTP_PENDING = "kaaru-totp-new"
const cookieOpts = (s: number) => ({ httpOnly: true, sameSite: "strict" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: s })

async function me(): Promise<UserRow | null> {
  return currentUser()
}

export async function updateName(input: { firstName: string; lastName: string }): Promise<Result> {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  const v = z.object({ firstName: nameField, lastName: lastNameField }).safeParse(input)
  if (!v.success) return problem(v.error)
  await updateUser(u.id, { first_name: v.data.firstName, last_name: v.data.lastName })
  await log(u.id, "profile-changed", { what: "name" })
  return { ok: true }
}

/** Public needs a unique username; private keeps the username but hides the page. */
export async function setProfile(input: { username: string; isPublic: boolean }): Promise<Result> {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  const username = input.username.trim().toLowerCase().replace(/^@/, "")
  if (!username && input.isPublic) return { ok: false, error: "A public profile needs a username.", field: "username" }
  if (username) {
    const p = usernameProblem(username)
    if (p) return { ok: false, error: p, field: "username" }
  }
  try {
    await updateUser(u.id, { username: username || null, is_public: input.isPublic ? 1 : 0 })
  } catch (e) {
    if (isUniqueError(e, "username")) return { ok: false, error: "Someone already has that username. Try another.", field: "username" }
    throw e
  }
  await log(u.id, "profile-changed", { what: "profile", public: input.isPublic, username })
  return { ok: true }
}

/** Is this username free? For the live check while typing. */
export async function usernameFree(name: string): Promise<{ ok: boolean; error?: string }> {
  const u = await me()
  const n = name.trim().toLowerCase().replace(/^@/, "")
  const p = usernameProblem(n)
  if (p) return { ok: false, error: p }
  const { one } = await import("@/lib/server/db")
  const taken = await one<{ id: string }>("SELECT id FROM users WHERE username = ?", [n])
  return taken && taken.id !== u?.id ? { ok: false, error: "Someone already has that username." } : { ok: true }
}

export async function saveAvatar(spec: unknown): Promise<Result> {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  const clean = normalizeAvatar(spec, u.id)
  await updateUser(u.id, { avatar: JSON.stringify(clean) })
  await log(u.id, "avatar-changed")
  return { ok: true }
}

export async function setEmail(email: string): Promise<Result> {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  if (!email.trim()) {
    if (u.password_hash && !u.phone) return { ok: false, error: "Your password signs in with this email. Add a phone number first, or remove the password.", field: "email" }
    await updateUser(u.id, { email: null })
    await log(u.id, "profile-changed", { what: "email removed" })
    return { ok: true }
  }
  if (!isEmail(email)) return { ok: false, error: "Enter an email like name@example.com.", field: "email" }
  try {
    await updateUser(u.id, { email: normalizeEmail(email) })
  } catch (e) {
    if (isUniqueError(e, "email")) return { ok: false, error: "Another account uses this email.", field: "email" }
    throw e
  }
  await log(u.id, "profile-changed", { what: "email" })
  return { ok: true }
}

export async function setPhone(phone: string, country: string): Promise<Result> {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  if (!phone.trim()) {
    if (u.password_hash && !u.email) return { ok: false, error: "Your password signs in with this number. Add an email first, or remove the password.", field: "phone" }
    await updateUser(u.id, { phone: null })
    await log(u.id, "profile-changed", { what: "phone removed" })
    return { ok: true }
  }
  const p = normalizePhone(phone, country)
  if (!p) return { ok: false, error: "That isn't a valid number for the country you picked.", field: "phone" }
  try {
    await updateUser(u.id, { phone: p })
  } catch (e) {
    if (isUniqueError(e, "phone")) return { ok: false, error: "Another account uses this number.", field: "phone" }
    throw e
  }
  await log(u.id, "profile-changed", { what: "phone" })
  return { ok: true }
}

/** Sets a first password, or changes one (which needs the current one). */
export async function setPassword(input: { current?: string; next: string }): Promise<Result> {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  if (!u.email && !u.phone) return { ok: false, error: "Add an email or a phone number first: a password signs in with one of them." }
  if (u.password_hash && !(await verifyPassword(input.current ?? "", u.password_hash))) return { ok: false, error: "Your current password doesn't match.", field: "current" }
  const v = passwordField.safeParse(input.next)
  if (!v.success) return { ...problem(v.error), field: "next" }
  await updateUser(u.id, { password_hash: await hashPassword(v.data) })
  await log(u.id, "password-changed")
  return { ok: true }
}

export async function removePassword(): Promise<Result> {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  if ((await signInMethodCount(u)) <= 1) return { ok: false, error: LAST_WAY }
  await updateUser(u.id, { password_hash: null })
  await log(u.id, "password-changed", { removed: true })
  return { ok: true }
}

export async function addPasskeyOptions() {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  const display = `${u.first_name} ${u.last_name}`.trim() || u.handle
  return { ok: true as const, options: await registrationOptions("add", { id: u.id, name: u.email ?? u.username ?? u.handle, display }) }
}

export async function addPasskeyFinish(response: RegistrationResponseJSON, label: string): Promise<Result> {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  const key = await verifyRegistration("add", response)
  if (!key || key.userId !== u.id) return { ok: false, error: "Your device didn't confirm it. Try again." }
  const name = (label.trim() || "Passkey").slice(0, 40)
  await storePasskey(key, name)
  await log(u.id, "passkey-added", { label: name })
  return { ok: true }
}

export async function removePasskey(id: string): Promise<Result> {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  const keys = await getPasskeys(u.id)
  const key = keys.find((k) => k.id === id)
  if (!key) return { ok: false, error: "That passkey is already gone." }
  if ((await signInMethodCount(u)) <= 1) return { ok: false, error: LAST_WAY }
  await run("DELETE FROM passkeys WHERE id = ? AND user_id = ?", [id, u.id])
  await log(u.id, "passkey-removed", { label: key.label })
  return { ok: true }
}

/** A new authenticator key to scan; it replaces the old one only once a code proves it works. */
export async function startAuthenticator(): Promise<Result<{ qr: string; key: string }>> {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  const a = await newAuthenticator(u.email ?? u.username ?? u.handle)
  ;(await cookies()).set(TOTP_PENDING, sign({ uid: u.id, sealed: a.sealed }, 15 * 60 * 1000, "totp-new"), cookieOpts(900))
  return { ok: true, qr: a.qr, key: a.base32 }
}

export async function confirmAuthenticator(code: string): Promise<Result> {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  const jar = await cookies()
  const p = verifySigned<{ uid: string; sealed: string }>(jar.get(TOTP_PENDING)?.value, "totp-new")
  if (!p || p.uid !== u.id) return { ok: false, error: "That took too long. Start again." }
  if (!checkCode(p.sealed, code)) return { ok: false, error: "That code didn't match. Use the newest one in the app.", field: "code" }
  jar.delete(TOTP_PENDING)
  await updateUser(u.id, { totp_secret: p.sealed, totp_enabled: 1 })
  await log(u.id, "authenticator-set", { replaced: !!u.totp_enabled })
  return { ok: true }
}

export async function removeAuthenticator(): Promise<Result> {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  if ((await signInMethodCount(u)) <= 1) return { ok: false, error: LAST_WAY }
  await updateUser(u.id, { totp_secret: null, totp_enabled: 0 })
  await log(u.id, "authenticator-removed")
  return { ok: true }
}

/** Marks the next GitHub or Google sign-in as linking to this account. The page then starts that sign-in. */
export async function startLink(provider: "github" | "google"): Promise<Result> {
  if (provider !== "github" && provider !== "google") return { ok: false, error: "Pick GitHub or Google." }
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  ;(await cookies()).set(LINK_COOKIE, sign({ uid: u.id, provider }, 10 * 60 * 1000, "link"), { ...cookieOpts(600), sameSite: "lax" })
  return { ok: true }
}

export async function unlinkGithub(): Promise<Result> {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  if (!u.github_id) return { ok: true }
  if ((await signInMethodCount(u)) <= 1) return { ok: false, error: LAST_WAY }
  await updateUser(u.id, { github_id: null, github_login: null })
  await log(u.id, "github-unlinked", { login: u.github_login })
  return { ok: true }
}

export async function unlinkGoogle(): Promise<Result> {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  if (!u.google_id) return { ok: true }
  if ((await signInMethodCount(u)) <= 1) return { ok: false, error: LAST_WAY }
  await updateUser(u.id, { google_id: null, google_email: null })
  await log(u.id, "google-unlinked", { email: u.google_email })
  return { ok: true }
}

/** Deletes the account and everything with it: passkeys, activity, saved parts. */
export async function deleteAccount(): Promise<Result> {
  const u = await me()
  if (!u) return SIGN_IN_FIRST
  await run("DELETE FROM passkeys WHERE user_id = ?", [u.id])
  await run("DELETE FROM activity WHERE user_id = ?", [u.id])
  await run("UPDATE push_subscriptions SET user_id = NULL WHERE user_id = ?", [u.id])
  await run("DELETE FROM users WHERE id = ?", [u.id])
  return { ok: true }
}
