"use client"

import { useSyncExternalStore } from "react"

// The visitor's own set of saved components, kept in this browser only (no account).
const KEY = "kaaru-collection"
const EMPTY: string[] = []
const listeners = new Set<() => void>()
let cache: string[] | null = null

function read(): string[] {
  if (cache) return cache
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]")
    cache = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []
  } catch {
    cache = []
  }
  return cache
}

function write(next: string[]) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {}
  for (const l of listeners) l()
}

function subscribe(l: () => void) {
  listeners.add(l)
  // Another tab changed the collection.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return
    cache = null
    l()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener("storage", onStorage)
  }
}

export function useCollection() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY)
  return {
    ids,
    has: (id: string) => ids.includes(id),
    toggle: (id: string) => write(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]),
    remove: (id: string) => write(ids.filter((x) => x !== id)),
    clear: () => write([]),
  }
}

export const collectionCommand = (ids: string[]) => `npx kaaru add ${ids.join(" ")}`
