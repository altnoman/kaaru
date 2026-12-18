import "server-only"
import { randomInt, randomUUID } from "node:crypto"
import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js"

import { all, now, one, run } from "./db"

export type Prefs = {
  theme?: "light" | "dark" | "system"
  /** Every sound, the master switch. */
  sounds?: boolean
  /** Sounds on clicks and taps. */
  clickSounds?: boolean
  /** The chime when an update notification arrives. */
  notifySound?: boolean
  /** Browser notifications about new components and site updates. */
  notifications?: boolean
}

export type UserRow = {
  id: string
  first_name: string
  last_name: string
  email: string | null
  phone: string | null
  handle: string
  password_hash: string | null
  totp_secret: string | null
  totp_enabled: number
  username: string | null
  is_public: number
  avatar: string | null
  github_id: string | null
  github_login: string | null
  google_id: string | null
  google_email: string | null
  prefs: string
  collection: string
  folders: string
  created_at: number
  updated_at: number
}

export type PasskeyRow = {
  id: string
  user_id: string
  public_key: string
  counter: number
  transports: string | null
  label: string
  created_at: number
  last_used_at: number | null
}

/** What the signed-in person's own pages get about their account. Never secrets. */
export type Me = {
  id: string
  firstName: string
  lastName: string
  email: string | null
  phone: string | null
  handle: string
  username: string | null
  isPublic: boolean
  avatar: unknown
  github: { login: string } | null
  google: { email: string } | null
  hasPassword: boolean
  totpEnabled: boolean
  passkeys: { id: string; label: string; createdAt: number; lastUsedAt: number | null }[]
  prefs: Prefs
  createdAt: number
}

const parse = <T>(s: string | null | undefined, fallback: T): T => {
  try {
    return s ? (JSON.parse(s) as T) : fallback
  } catch {
    return fallback
  }
}

export const getUser = (id: string) => one<UserRow>("SELECT * FROM users WHERE id = ?", [id])
export const getPasskeys = (userId: string) => all<PasskeyRow>("SELECT * FROM passkeys WHERE user_id = ? ORDER BY created_at", [userId])
export const getPasskey = (id: string) => one<PasskeyRow>("SELECT * FROM passkeys WHERE id = ?", [id])

export async function toMe(u: UserRow): Promise<Me> {
  const keys = await getPasskeys(u.id)
  return {
    id: u.id,
    firstName: u.first_name,
    lastName: u.last_name,
    email: u.email,
    phone: u.phone,
    handle: u.handle,
    username: u.username,
    isPublic: !!u.is_public,
    avatar: parse(u.avatar, null),
    github: u.github_login ? { login: u.github_login } : null,
    google: u.google_id ? { email: u.google_email ?? "" } : null,
    hasPassword: !!u.password_hash,
    totpEnabled: !!u.totp_enabled,
    passkeys: keys.map((k) => ({ id: k.id, label: k.label, createdAt: k.created_at, lastUsedAt: k.last_used_at })),
    prefs: parse<Prefs>(u.prefs, {}),
    createdAt: u.created_at,
  }
}

// An account ID like "7F3K-92QD": Crockford base32, no look-alike letters.
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"
function makeHandle() {
  let s = ""
  for (let i = 0; i < 8; i++) s += ALPHABET[randomInt(ALPHABET.length)]
  return `${s.slice(0, 4)}-${s.slice(4)}`
}
export const HANDLE_RE = /^[0-9A-Z]{4}-?[0-9A-Z]{4}$/i
export const normalizeHandle = (s: string) => {
  const c = s.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/[IL]/g, "1").replace(/O/g, "0")
  return `${c.slice(0, 4)}-${c.slice(4, 8)}`
}

export const normalizeEmail = (s: string) => s.trim().toLowerCase()
export const isEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim())

/** A phone number in E.164 ("+8801712345678"), or null when it isn't a valid number. */
export function normalizePhone(input: string, country?: string) {
  const p = parsePhoneNumberFromString(input.trim(), (country || undefined) as CountryCode | undefined)
  return p && p.isValid() ? p.number : null
}

export const USERNAME_RE = /^[a-z][a-z0-9_.-]{2,23}$/
const RESERVED = new Set([
  "admin", "administrator", "root", "kaaru", "support", "help", "api", "account", "accounts", "settings", "sign-in",
  "sign-up", "signin", "signup", "login", "logout", "reset", "saved", "looks", "connect", "mcp", "preview", "u", "me",
  "about", "team", "staff", "official", "security", "null", "undefined", "github", "google", "system",
])
export function usernameProblem(name: string) {
  if (!USERNAME_RE.test(name)) return "Use 3 to 24 letters, numbers, dots, dashes or underscores, starting with a letter."
  if (RESERVED.has(name)) return "That name is reserved. Try another."
  return null
}

/** Finds an account by email, phone, username or account ID. */
export async function findByIdentifier(raw: string, country?: string) {
  const s = raw.trim()
  if (!s) return null
  if (s.includes("@")) return one<UserRow>("SELECT * FROM users WHERE email = ?", [normalizeEmail(s)])
  if (HANDLE_RE.test(s.replace(/\s/g, ""))) {
    const u = await one<UserRow>("SELECT * FROM users WHERE handle = ?", [normalizeHandle(s)])
    if (u) return u
  }
  if (/^[+\d][\d\s().-]{5,}$/.test(s)) {
    const phone = normalizePhone(s, country)
    if (phone) return one<UserRow>("SELECT * FROM users WHERE phone = ?", [phone])
  }
  return one<UserRow>("SELECT * FROM users WHERE username = ?", [s.toLowerCase()])
}

export async function createUser(fields: {
  id?: string
  firstName: string
  lastName: string
  email?: string | null
  phone?: string | null
  passwordHash?: string | null
  totpSecret?: string | null
  githubId?: string | null
  githubLogin?: string | null
  googleId?: string | null
  googleEmail?: string | null
  prefs?: Prefs
}) {
  const id = fields.id ?? randomUUID()
  const t = now()
  for (let attempt = 0; attempt < 5; attempt++) {
    try {
      await run(
        `INSERT INTO users (id, first_name, last_name, email, phone, handle, password_hash, totp_secret, totp_enabled,
           github_id, github_login, google_id, google_email, prefs, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        [
          id,
          fields.firstName,
          fields.lastName,
          fields.email ?? null,
          fields.phone ?? null,
          makeHandle(),
          fields.passwordHash ?? null,
          fields.totpSecret ?? null,
          fields.totpSecret ? 1 : 0,
          fields.githubId ?? null,
          fields.githubLogin ?? null,
          fields.googleId ?? null,
          fields.googleEmail ?? null,
          JSON.stringify(fields.prefs ?? {}),
          t,
          t,
        ],
      )
      return id
    } catch (e) {
      // Only a clash on the random account ID is worth another go.
      if (!String(e).includes("users.handle")) throw e
    }
  }
  throw new Error("Couldn't make an account ID")
}

export async function updateUser(id: string, fields: Partial<Record<keyof UserRow, string | number | null>>) {
  const keys = Object.keys(fields)
  if (!keys.length) return
  await run(`UPDATE users SET ${keys.map((k) => `${k} = ?`).join(", ")}, updated_at = ? WHERE id = ?`, [
    ...keys.map((k) => fields[k as keyof UserRow] ?? null),
    now(),
    id,
  ])
}

/** How many ways this account has to sign in; the last one can't be removed. */
export async function signInMethodCount(u: UserRow) {
  const keys = await getPasskeys(u.id)
  return keys.length + (u.totp_enabled ? 1 : 0) + (u.password_hash && (u.email || u.phone) ? 1 : 0) + (u.github_id ? 1 : 0) + (u.google_id ? 1 : 0)
}

export const isUniqueError = (e: unknown, column: string) => String(e).includes(`UNIQUE constraint failed: users.${column}`)
