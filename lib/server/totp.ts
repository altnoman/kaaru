import "server-only"
import { Secret, TOTP } from "otpauth"
import QRCode from "qrcode"

import { seal, unseal } from "./secrets"

const make = (secret: Secret, label: string) => new TOTP({ issuer: "Kaaru", label, algorithm: "SHA1", digits: 6, period: 30, secret })

/** A new authenticator key: the sealed secret to store, and what the person scans or types. */
export async function newAuthenticator(label: string) {
  const secret = new Secret({ size: 20 })
  const totp = make(secret, label)
  const uri = totp.toString()
  const qr = await QRCode.toString(uri, { type: "svg", margin: 1, errorCorrectionLevel: "M", color: { dark: "#000000", light: "#ffffff" } })
  return { sealed: seal(secret.base32), base32: secret.base32.replace(/(.{4})/g, "$1 ").trim(), qr }
}

/** Checks a 6-digit code against a sealed secret, allowing one step of clock drift either way. */
export function checkCode(sealed: string | null | undefined, code: string) {
  const base32 = unseal(sealed)
  const clean = code.replace(/\D/g, "")
  if (!base32 || clean.length !== 6) return false
  return make(Secret.fromBase32(base32), "Kaaru").validate({ token: clean, window: 1 }) !== null
}
