import "server-only"
import { createCipheriv, createDecipheriv, createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto"
import { promisify } from "node:util"

const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, len: number, opts: object) => Promise<Buffer>

function secret() {
  const s = process.env.AUTH_SECRET
  if (!s) throw new Error("AUTH_SECRET is not set")
  return s
}
const keyFor = (purpose: string) => createHash("sha256").update(`${secret()}:${purpose}`).digest()

/** scrypt, with its parameters stored next to the hash so they can change later. */
export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const hash = await scryptAsync(password.normalize("NFKC"), salt, 64, { N: 16384, r: 8, p: 1 })
  return `scrypt$16384$8$1$${salt.toString("base64url")}$${hash.toString("base64url")}`
}

export async function verifyPassword(password: string, stored: string | null | undefined) {
  if (!stored) return false
  const [kind, N, r, p, salt, hash] = stored.split("$")
  if (kind !== "scrypt") return false
  const want = Buffer.from(hash, "base64url")
  const got = await scryptAsync(password.normalize("NFKC"), Buffer.from(salt, "base64url"), want.length, { N: +N, r: +r, p: +p })
  return got.length === want.length && timingSafeEqual(got, want)
}

/** AES-256-GCM, for secrets the server must read back (authenticator keys). */
export function seal(plain: string) {
  const iv = randomBytes(12)
  const c = createCipheriv("aes-256-gcm", keyFor("seal"), iv)
  const body = Buffer.concat([c.update(plain, "utf8"), c.final()])
  return `v1.${iv.toString("base64url")}.${body.toString("base64url")}.${c.getAuthTag().toString("base64url")}`
}

export function unseal(sealed: string | null | undefined) {
  if (!sealed) return null
  const [v, iv, body, tag] = sealed.split(".")
  if (v !== "v1") return null
  try {
    const d = createDecipheriv("aes-256-gcm", keyFor("seal"), Buffer.from(iv, "base64url"))
    d.setAuthTag(Buffer.from(tag, "base64url"))
    return Buffer.concat([d.update(Buffer.from(body, "base64url")), d.final()]).toString("utf8")
  } catch {
    return null
  }
}

/** A signed, expiring token: `{...data, exp}` as base64url JSON plus an HMAC. */
export function sign(data: Record<string, unknown>, ttlMs: number, purpose: string) {
  const body = Buffer.from(JSON.stringify({ ...data, exp: Date.now() + ttlMs })).toString("base64url")
  const mac = createHmac("sha256", keyFor(`sign:${purpose}`)).update(body).digest("base64url")
  return `${body}.${mac}`
}

export function verifySigned<T extends Record<string, unknown>>(token: string | null | undefined, purpose: string): T | null {
  if (!token) return null
  const [body, mac] = token.split(".")
  if (!body || !mac) return null
  const want = createHmac("sha256", keyFor(`sign:${purpose}`)).update(body).digest()
  const got = Buffer.from(mac, "base64url")
  if (got.length !== want.length || !timingSafeEqual(got, want)) return null
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as T & { exp: number }
    return data.exp > Date.now() ? data : null
  } catch {
    return null
  }
}

export const randomId = (bytes = 16) => randomBytes(bytes).toString("base64url")
