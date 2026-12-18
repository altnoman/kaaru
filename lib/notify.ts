"use client"

import { useSyncExternalStore } from "react"

/** Browser notifications about new components and site updates. */
export type NotifyState = "unsupported" | "default" | "denied" | "on" | "off"

const listeners = new Set<() => void>()
let state: NotifyState | null = null
const emit = () => listeners.forEach((l) => l())

export const notificationsWork = () =>
  typeof window !== "undefined" && "Notification" in window && "serviceWorker" in navigator && "PushManager" in window && !!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY

async function subscriptionNow() {
  const reg = await navigator.serviceWorker.getRegistration("/")
  return reg ? reg.pushManager.getSubscription() : null
}

/** Reads where things stand: permission plus whether this browser has a subscription. */
export async function readNotifyState(): Promise<NotifyState> {
  if (!notificationsWork()) return (state = "unsupported")
  if (Notification.permission === "denied") return (state = "denied")
  if (Notification.permission === "default") return (state = "default")
  return (state = (await subscriptionNow().catch(() => null)) ? "on" : "off")
}

export function useNotifyState(): NotifyState | null {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      if (state === null) readNotifyState().then(emit)
      return () => listeners.delete(l)
    },
    () => state,
    () => null,
  )
}

const key = (b64: string) => {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4)
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"))
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

/** Asks for permission (from a click), subscribes, and tells the server. */
export async function turnOnNotifications(): Promise<NotifyState> {
  if (!notificationsWork()) return "unsupported"
  const permission = await Notification.requestPermission()
  if (permission !== "granted") {
    state = permission === "denied" ? "denied" : "default"
    emit()
    return state
  }
  const reg = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" })
  await navigator.serviceWorker.ready
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!) }))
  await fetch("/api/push", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sub.toJSON()) })
  state = "on"
  emit()
  return state
}

export async function turnOffNotifications() {
  const sub = await subscriptionNow().catch(() => null)
  if (sub) {
    await fetch("/api/push", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ endpoint: sub.endpoint }) }).catch(() => {})
    await sub.unsubscribe().catch(() => {})
  }
  state = Notification.permission === "granted" ? "off" : await readNotifyState()
  emit()
}

/** After sign-in, ties this browser's subscription to the account (and back to none on sign-out). */
export async function resendSubscription() {
  const sub = await subscriptionNow().catch(() => null)
  if (sub) await fetch("/api/push", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sub.toJSON()) }).catch(() => {})
}
