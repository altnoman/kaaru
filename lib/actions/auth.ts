"use server"

import { randomUUID } from "node:crypto"
import { cookies } from "next/headers"
import { z } from "zod"
import type { AuthenticationResponseJSON, RegistrationResponseJSON } from "@simplewebauthn/server"

import { log } from "@/lib/server/activity"
import { failed, locked, LOCKED_MESSAGE } from "@/lib/server/attempts"
import { hashPassword, sign, verifySigned } from "@/lib/server/secrets"
import { ticketFor } from "@/lib/server/session"
import { checkCode, newAuthenticator } from "@/lib/server/totp"
import {
  createUser,
  findByIdentifier,
  getPasskeys,
  getUser,
  isEmail,
  isUniqueError,
  normalizeEmail,
  normalizePhone,
  updateUser,
} from "@/lib/server/users"
import { authenticationOptions, existingPasskeys, registrationOptions, storePasskey, verifyAuthentication, verifyRegistration } from "@/lib/server/webauthn"
import { lastNameField, nameField, passwordField, problem, type Result } from "./validate"

const PENDING = "kaaru-pending"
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

/** Step 1 of signing up with fingerprint or face: the options the device needs. */
export async function passkeySignUpOptions(input: { firstName: string; lastName: string }, deviceKeys: string[] = []) {
  const v = names.safeParse(input)
  if (!v.success) return problem(v.error)
  const id = randomUUID()
  const jar = await cookies()
  jar.set(PENDING, sign({ id, ...v.data }, 5 * 60 * 1000, "pending"), cookieOpts(300))
  const display = `${v.data.firstName} ${v.data.lastName}`
  const options = await registrationOptions("sign-up", { id, name: display, display }, deviceKeys)
  return { ok: true as const, options }
}

/** Step 2: the device made the passkey; the account is created with it. */
export async function passkeySignUpFinish(response: RegistrationResponseJSON, label: string): Promise<Result<{ ticket: string; handle: string }>> {
  const jar = await cookies()
  const pending = verifySigned<{ id: string; firstName: string; lastName: string }>(jar.get(PENDING)?.value, "pending")
  jar.delete(PENDING)
  if (!pending) return { ok: false, error: "That took too long. Start again." }
  const key = await verifyRegistration("sign-up", response)
  if (!key || key.userId !== pending.id) return { ok: false, error: "Your device didn't confirm it. Try again." }
  await createUser({ id: pending.id, firstName: pending.firstName, lastName: pending.lastName })
  await storePasskey(key, cleanLabel(label))
  await log(pending.id, "signed-up", { method: "passkey", label: cleanLabel(label) })
  const u = await getUser(pending.id)
  return { ok: true, ticket: ticketFor(pending.id), handle: u!.handle }
}

/** Step 1 of signing up with an authenticator app: a key to scan. */
export async function authenticatorSignUpStart(input: { firstName: string; lastName: string }) {
  const v = names.safeParse(input)
  if (!v.success) return problem(v.error)
  const a = await newAuthenticator(`${v.data.firstName} ${v.data.lastName}`)
  const jar = await cookies()
  jar.set(PENDING, sign({ ...v.data, sealed: a.sealed }, 15 * 60 * 1000, "pending-totp"), cookieOpts(900))
  return { ok: true as const, qr: a.qr, key: a.base32 }
}

/** Step 2: the first code from the app proves it's set up; the account is created. */
export async function authenticatorSignUpFinish(code: string): Promise<Result<{ ticket: string; handle: string }>> {
  const jar = await cookies()
  const pending = verifySigned<{ firstName: string; lastName: string; sealed: string }>(jar.get(PENDING)?.value, "pending-totp")
  if (!pending) return { ok: false, error: "That took too long. Start again." }
  if (!checkCode(pending.sealed, code)) return { ok: false, error: "That code didn't match. Use the newest one in the app.", field: "code" }
  jar.delete(PENDING)
  const id = await createUser({ firstName: pending.firstName, lastName: pending.lastName, totpSecret: pending.sealed })
  await log(id, "signed-up", { method: "authenticator" })
  const u = await getUser(id)
  return { ok: true, ticket: ticketFor(id), handle: u!.handle }
}

/** Options to sign in with a passkey; the device offers the passkeys it has for Kaaru. */
export async function passkeySignInOptions(deviceKeys: string[] = []) {
  return authenticationOptions("sign-in", undefined, deviceKeys)
}

/**
 * Of the Kaaru passkeys a device says it holds, the ones that still belong to an account. Sign-up
 * uses it to send someone who already has an account on this device to sign in instead.
 */
export async function passkeysOnDevice(ids: string[]): Promise<string[]> {
  if (!Array.isArray(ids)) return []
  return (await existingPasskeys(ids)).map((k) => k.id)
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

const cleanLabel = (s: string) => (s.trim() || "Passkey").slice(0, 40)
