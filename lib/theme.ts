"use client"

import { useSyncExternalStore } from "react"

/** Light, dark, or the device's own setting. Saved in this browser, and in the account when signed in. */
export type ThemeChoice = "light" | "dark" | "system"
export const THEME_KEY = "kaaru-theme"
const EVENT = "kaaru-theme"

function read(): ThemeChoice {
  try {
    const t = localStorage.getItem(THEME_KEY)
    return t === "light" || t === "dark" ? t : "system"
  } catch {
    return "system"
  }
}

function subscribe(fn: () => void) {
  const onStorage = (e: StorageEvent) => e.key === THEME_KEY && fn()
  window.addEventListener(EVENT, fn)
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener(EVENT, fn)
    window.removeEventListener("storage", onStorage)
  }
}

export function useThemeChoice() {
  return useSyncExternalStore(subscribe, read, () => "system" as ThemeChoice)
}

/** Applies and saves a choice. `fromAccount` marks one loaded from the account, so it isn't saved back. */
export function setThemeChoice(next: ThemeChoice, { fromAccount = false } = {}) {
  const root = document.documentElement
  if (next === "system") delete root.dataset.theme
  else root.dataset.theme = next
  // The browser's own bar follows: a fixed color, or each tag's own media query for the device setting.
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => {
    const dark = next === "dark" || (next === "system" && /dark/.test(m.getAttribute("media") ?? ""))
    m.setAttribute("content", dark ? "#000000" : "#ffffff")
  })
  try {
    if (next === "system") localStorage.removeItem(THEME_KEY)
    else localStorage.setItem(THEME_KEY, next)
  } catch {}
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { choice: next, fromAccount } }))
}

export const THEME_ORDER: ThemeChoice[] = ["light", "dark", "system"]
export const THEME_LABEL: Record<ThemeChoice, string> = { light: "Light", dark: "Dark", system: "Device default" }
