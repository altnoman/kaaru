"use server"

import { cookies } from "next/headers"
import { z } from "zod"
import type { AuthenticationResponseJSON } from "@simplewebauthn/server"

import { log } from "@/lib/server/activity"
import { failed, locked, LOCKED_MESSAGE } from "@/lib/server/attempts"
import { hashPassword, sign, verifySigned } from "@/lib/server/secrets"
import { ticketFor } from "@/lib/server/session"
import { checkCode } from "@/lib/server/totp"
import {
  createUser,
  findByIdentifier,
  getPasskeys,
  isEmail,
  isUniqueError,
  normalizeEmail,
  normalizePhone,
  updateUser,
} from "@/lib/server/users"
import { authenticationOptions, verifyAuthentication } from "@/lib/server/webauthn"
import { lastNameField, nameField, passwordField, problem, type Result } from "./validate"

const RESET = "kaaru-reset"
const cookieOpts = (seconds: number) => ({ httpOnly: true, sameSite: "strict" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: seconds })

const names = z.object({ firstName: nameField, lastName: lastNameField })

/** Sign up with an email or a phone number and a password. */
export async function signUpWithPassword(input: {
  firstName: string
  lastName: string
  via: "email" | "phone"
  email?: string
  phone?: string
  country?: string
  password: string
}): Promise<Result<{ ticket: string }>> {
  const base = names.extend({ password: passwordField }).safeParse(input)
  if (!base.success) return problem(base.error)
  let email: string | null = null
  let phone: string | null = null
  if (input.via === "email") {
    if (!input.email || !isEmail(input.email)) return { ok: false, error: "Enter an email like name@example.com.", field: "email" }
    email = normalizeEmail(input.email)
  } else {
    phone = normalizePhone(input.phone ?? "", input.country)
    if (!phone) return { ok: false, error: "That isn't a valid number for the country you picked.", field: "phone" }
  }
  try {
    const id = await createUser({ firstName: base.data.firstName, lastName: base.data.lastName, email, phone, passwordHash: await hashPassword(base.data.password) })
    await log(id, "signed-up", { method: input.via })
    return { ok: true, ticket: ticketFor(id) }
  } catch (e) {
    if (isUniqueError(e, "email")) return { ok: false, error: "An account already uses this email. Sign in instead.", field: "email" }
    if (isUniqueError(e, "phone")) return { ok: false, error: "An account already uses this number. Sign in instead.", field: "phone" }
    throw e
  }
}

export async function passkeySignInOptions() {
  return authenticationOptions("sign-in")
}

// Password reset: no codes by text or email. The person proves it's them with their passkey or
// their authenticator app, then sets a new password.

/** Which ways this account can prove it's the owner. */
export async function resetMethods(input: { identifier: string; country?: string }): Promise<Result<{ passkey: boolean; authenticator: boolean }>> {
  const key = `reset:${input.identifier.trim().toLowerCase()}`
  if (await locked(key)) return { ok: false, error: LOCKED_MESSAGE }
  const u = await findByIdentifier(input.identifier, input.country)
  if (!u) {
    await failed(key)
    return { ok: false, error: "No account matches that. Check it, or use your account ID.", field: "identifier" }
  }
  const keys = await getPasskeys(u.id)
  return { ok: true, passkey: keys.length > 0, authenticator: !!u.totp_enabled }
}

export async function resetPasskeyOptions(input: { identifier: string; country?: string }) {
  const u = await findByIdentifier(input.identifier, input.country)
  if (!u) return { ok: false as const, error: "No account matches that." }
  return { ok: true as const, options: await authenticationOptions("reset", u.id) }
}

export async function resetWithPasskey(response: AuthenticationResponseJSON): Promise<Result> {
  const uid = await verifyAuthentication("reset", response)
  if (!uid) return { ok: false, error: "Your device didn't confirm it. Try again." }
  ;(await cookies()).set(RESET, sign({ uid }, 10 * 60 * 1000, "reset"), cookieOpts(600))
  return { ok: true }
}

export async function resetWithAuthenticator(input: { identifier: string; country?: string; code: string }): Promise<Result> {
  const key = `reset:${input.identifier.trim().toLowerCase()}`
  if (await locked(key)) return { ok: false, error: LOCKED_MESSAGE }
  const u = await findByIdentifier(input.identifier, input.country)
  if (!u || !u.totp_enabled || !checkCode(u.totp_secret, input.code)) {
    await failed(key)
    return { ok: false, error: "That code didn't match. Use the newest one in the app.", field: "code" }
  }
  ;(await cookies()).set(RESET, sign({ uid: u.id }, 10 * 60 * 1000, "reset"), cookieOpts(600))
  return { ok: true }
}

export async function resetSetPassword(password: string): Promise<Result<{ ticket: string }>> {
  const jar = await cookies()
  const r = verifySigned<{ uid: string }>(jar.get(RESET)?.value, "reset")
  if (!r) return { ok: false, error: "That took too long. Start the reset again." }
  const v = passwordField.safeParse(password)
  if (!v.success) return { ...problem(v.error), field: "password" }
  jar.delete(RESET)
  await updateUser(r.uid, { password_hash: await hashPassword(v.data) })
  await log(r.uid, "password-reset")
  return { ok: true, ticket: ticketFor(r.uid) }
}

