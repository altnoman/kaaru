import "server-only"
import { cookies, headers } from "next/headers"
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type AuthenticatorTransport,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server"

import { all, now, run } from "./db"
import { sign, verifySigned } from "./secrets"
import { getPasskey, getPasskeys, type PasskeyRow } from "./users"

const COOKIE = "kaaru-webauthn"
const TTL = 5 * 60 * 1000

/** This site's host and origin, read from the request, so passkeys work on every address it runs at. */
async function site() {
  const h = await headers()
  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "localhost").split(",")[0].trim()
  const proto = (h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")).split(",")[0].trim()
  return { rpID: host.split(":")[0], origin: `${proto}://${host}` }
}

type Pending = { challenge: string; purpose: Purpose; uid?: string; userId?: string }
export type Purpose = "sign-up" | "add" | "sign-in" | "reset"

async function remember(p: Pending) {
  const jar = await cookies()
  jar.set(COOKIE, sign(p, TTL, "webauthn"), { httpOnly: true, sameSite: "strict", secure: process.env.NODE_ENV === "production", path: "/", maxAge: TTL / 1000 })
}

async function take(purpose: Purpose) {
  const jar = await cookies()
  const p = verifySigned<Pending>(jar.get(COOKIE)?.value, "webauthn")
  jar.delete(COOKIE)
  return p && p.purpose === purpose ? p : null
}

const toB64 = (b: Uint8Array) => Buffer.from(b).toString("base64url")
const fromB64 = (s: string) => new Uint8Array(Buffer.from(s, "base64url"))
const transportsOf = (k: PasskeyRow) => (k.transports ? (JSON.parse(k.transports) as AuthenticatorTransport[]) : undefined)

/**
 * Options to make a new passkey (fingerprint, face or the device's screen lock). `userId` is the
 * new or existing account's id; `name` is what the device shows for it.
 */
export async function registrationOptions(purpose: "sign-up" | "add", user: { id: string; name: string; display: string }, deviceKeys: string[] = []) {
  const { rpID } = await site()
  // Adding: the account's own keys. Signing up: Kaaru keys this device says it holds, so the device
  // refuses to make a second account's passkey next to one it already has.
  const existing = purpose === "add" ? await getPasskeys(user.id) : await existingPasskeys(deviceKeys)
  const options = await generateRegistrationOptions({
    rpName: "Kaaru",
    rpID,
    userID: new TextEncoder().encode(user.id),
    userName: user.name,
    userDisplayName: user.display,
    attestationType: "none",
    excludeCredentials: existing.map((k) => ({ id: k.id, transports: transportsOf(k) })),
    // A passkey the device keeps, unlocked by fingerprint or face, so sign-in needs no name.
    authenticatorSelection: { residentKey: "required", userVerification: "required" },
  })
  await remember({ challenge: options.challenge, purpose, userId: user.id })
  return options
}

/** Checks a new passkey; returns it ready to store, or null. */
export async function verifyRegistration(purpose: "sign-up" | "add", response: RegistrationResponseJSON) {
  const pending = await take(purpose)
  if (!pending?.userId) return null
  const { rpID, origin } = await site()
  try {
    const r = await verifyRegistrationResponse({ response, expectedChallenge: pending.challenge, expectedOrigin: origin, expectedRPID: rpID, requireUserVerification: true })
    if (!r.verified) return null
    const c = r.registrationInfo.credential
    return { userId: pending.userId, id: c.id, publicKey: toB64(c.publicKey), counter: c.counter, transports: c.transports ?? [] }
  } catch {
    return null
  }
}

export async function storePasskey(k: { userId: string; id: string; publicKey: string; counter: number; transports: string[] }, label: string) {
  await run("INSERT INTO passkeys (id, user_id, public_key, counter, transports, label, created_at) VALUES (?,?,?,?,?,?,?)", [
    k.id,
    k.userId,
    k.publicKey,
    k.counter,
    JSON.stringify(k.transports),
    label,
    now(),
  ])
}

/** Which of these passkey ids still belong to an account; ids of deleted keys drop out. */
export async function existingPasskeys(ids: string[]) {
  const clean = ids.filter((x) => typeof x === "string" && x.length > 0 && x.length <= 512).slice(0, 20)
  if (!clean.length) return [] as PasskeyRow[]
  return all<PasskeyRow>(`SELECT * FROM passkeys WHERE id IN (${clean.map(() => "?").join(",")})`, clean)
}

/**
 * Options to sign in with a passkey. For a reset, only that account's passkeys are offered; given
 * device keys, only those (the device's own account), else any passkey the device has for Kaaru.
 */
export async function authenticationOptions(purpose: "sign-in" | "reset", userId?: string, deviceKeys: string[] = []) {
  const { rpID } = await site()
  const keys = userId ? await getPasskeys(userId) : await existingPasskeys(deviceKeys)
  const options = await generateAuthenticationOptions({
    rpID,
    userVerification: "required",
    allowCredentials: keys.map((k) => ({ id: k.id, transports: transportsOf(k) })),
  })
  await remember({ challenge: options.challenge, purpose, uid: userId })
  return options
}

/** Checks a passkey sign-in; returns the account id, or null. */
export async function verifyAuthentication(purpose: "sign-in" | "reset", response: AuthenticationResponseJSON) {
  const pending = await take(purpose)
  if (!pending) return null
  const key = await getPasskey(response.id)
  if (!key || (pending.uid && key.user_id !== pending.uid)) return null
  const { rpID, origin } = await site()
  try {
    const r = await verifyAuthenticationResponse({
      response,
      expectedChallenge: pending.challenge,
      expectedOrigin: origin,
      expectedRPID: rpID,
      requireUserVerification: true,
      credential: { id: key.id, publicKey: fromB64(key.public_key), counter: Number(key.counter), transports: transportsOf(key) },
    })
    if (!r.verified) return null
    await run("UPDATE passkeys SET counter = ?, last_used_at = ? WHERE id = ?", [r.authenticationInfo.newCounter, now(), key.id])
    return key.user_id
  } catch {
    return null
  }
}
