"use client"

import { browserSupportsWebAuthn } from "@simplewebauthn/browser"
import { signIn } from "next-auth/react"

import { refreshAccount } from "@/lib/account"

/** Only paths on this site; anything else goes home. */
export function safeNext(next: string | null | undefined) {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/sign-") ? next : "/"
}

export const passkeysWork = () => typeof window !== "undefined" && browserSupportsWebAuthn()

/** Signs in with one of the credential providers; returns an error to show, or null. */
export async function credentialSignIn(provider: "password" | "passkey" | "totp" | "ticket", fields: Record<string, string>) {
  const r = await signIn(provider, { ...fields, redirect: false })
  if (!r || r.error) {
    if (r?.code === "locked") return "Too many tries. Wait 15 minutes and try again."
    if (provider === "password") return "That doesn't match an account. Check both and try again."
    if (provider === "totp") return "That code didn't match. Use the newest one in your app."
    if (provider === "passkey") return "Your device didn't sign you in. Try again, or use another way."
    return "Something went wrong. Try again."
  }
  await refreshAccount()
  return null
}

/** A device's own error for a cancelled or refused passkey prompt reads as plain words. */
export function passkeyError(e: unknown) {
  const name = (e as { name?: string })?.name
  if (name === "NotAllowedError" || name === "AbortError") return "That was cancelled or timed out. Try again when you're ready."
  if (name === "InvalidStateError") return "This device already has a passkey for this account."
  if (name === "SecurityError") return "Passkeys need a secure address (https)."
  return "Your device couldn't do that. Try again, or use another way."
}

export const looksLikePhone = (s: string) => /^[+\d][\d\s().-]{5,}$/.test(s.trim()) && !/^[0-9A-Z]{4}-[0-9A-Z]{4}$/i.test(s.trim())
