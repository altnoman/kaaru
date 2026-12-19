"use client"

import { FaceIdIcon, FingerPrintIcon } from "@hugeicons/core-free-icons"

/**
 * What unlocks a passkey on this device. A page can't choose face or fingerprint: the device
 * decides (a Mac has Touch ID, an iPhone Face ID), so Kaaru offers one option named after it.
 */
export type Unlock = { label: string; noun: string; icon: typeof FaceIdIcon }

/** Before the page knows the device (and on the server): the same words everywhere. */
export const ANY_UNLOCK: Unlock = { label: "Fingerprint or face", noun: "your fingerprint or face", icon: FingerPrintIcon }

export function deviceUnlock(): Unlock {
  const ua = typeof navigator === "undefined" ? "" : navigator.userAgent
  const touch = typeof navigator !== "undefined" && navigator.maxTouchPoints > 1
  if (/iPhone/.test(ua)) return { label: "Face ID", noun: "your face", icon: FaceIdIcon }
  // iPads report themselves as a Mac; touch points tell them apart. Some have Touch ID, some Face ID.
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && touch)) return { label: "Face ID or Touch ID", noun: "your face or fingerprint", icon: FaceIdIcon }
  if (/Macintosh/.test(ua)) return { label: "Touch ID", noun: "your fingerprint", icon: FingerPrintIcon }
  if (/Windows/.test(ua)) return { label: "Windows Hello", noun: "your face, fingerprint or PIN", icon: FaceIdIcon }
  return ANY_UNLOCK
}

// The Kaaru passkeys this device holds, by credential id (not secret: it only names the key).
// A passkey stays on the device after signing out, so sign-up can tell someone they already
// have an account here instead of making a second one.
const KEY = "kaaru-passkeys"

export function knownPasskeys(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]")
    return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 20) : []
  } catch {
    return []
  }
}

function save(ids: string[]) {
  try {
    if (ids.length) localStorage.setItem(KEY, JSON.stringify(ids.slice(-20)))
    else localStorage.removeItem(KEY)
  } catch {}
}

export const rememberPasskey = (id: string) => save([...knownPasskeys().filter((x) => x !== id), id])
export const forgetPasskeys = (ids: string[]) => save(knownPasskeys().filter((x) => !ids.includes(x)))
