"use client"

import { useSyncExternalStore } from "react"

/** The signed-in person, as /api/me returns it. Mirrors lib/server/users.ts `Me`. */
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
  hasPassword: boolean
  totpEnabled: boolean
  passkeys: { id: string; label: string; createdAt: number; lastUsedAt: number | null }[]
  prefs: Prefs
  createdAt: number
}

export type Prefs = {
  theme?: "light" | "dark" | "system"
  sounds?: boolean
  clickSounds?: boolean
  notifySound?: boolean
  notifications?: boolean
}

/** undefined while it's being asked for, null when signed out. */
type State = Me | null | undefined
let state: State = undefined
let loading: Promise<void> | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/** Asks the server who is signed in. Called once on load and again after any change. */
export function refreshAccount() {
  loading = fetch("/api/me", { cache: "no-store", credentials: "same-origin" })
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null)
    .then((me: Me | null) => {
      state = me
      emit()
    })
  return loading
}

function subscribe(l: () => void) {
  listeners.add(l)
  if (state === undefined && !loading) refreshAccount()
  return () => listeners.delete(l)
}

/** The signed-in person, null when signed out, undefined until known. */
export function useAccount(): State {
  return useSyncExternalStore(subscribe, () => state, () => undefined)
}

export const accountNow = () => state

/** Sends people to sign in and back to where they were. */
export function signInHref(next?: string) {
  const here = next ?? (typeof location === "undefined" ? "/" : location.pathname + location.search)
  return `/sign-in?next=${encodeURIComponent(here)}`
}

/** A full name, or the account ID when there's no name to show. */
export const displayName = (me: Pick<Me, "firstName" | "lastName" | "handle">) => `${me.firstName} ${me.lastName}`.trim() || me.handle

// Activity: pages report what people do; sent a few at a time, and only when signed in.
type Event = { kind: string; detail?: Record<string, string | number | boolean> }
let queue: Event[] = []
let timer: ReturnType<typeof setTimeout> | null = null

function flush() {
  timer = null
  if (!queue.length || !state) return
  const body = JSON.stringify(queue.splice(0, 20))
  if (document.visibilityState === "hidden" && navigator.sendBeacon) navigator.sendBeacon("/api/me/activity", new Blob([body], { type: "application/json" }))
  else fetch("/api/me/activity", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {})
  if (queue.length) timer = setTimeout(flush, 1000)
}

export function track(kind: "viewed" | "searched" | "image-searched" | "requested" | "copied" | "saved" | "unsaved" | "folder", detail?: Event["detail"]) {
  if (!state) return
  queue.push({ kind, detail })
  if (queue.length > 50) queue = queue.slice(-50)
  if (!timer) timer = setTimeout(flush, 1500)
}

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => {
    if (timer) clearTimeout(timer)
    flush()
  })
}
