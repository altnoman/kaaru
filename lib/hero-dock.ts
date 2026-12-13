"use client"

import { useSyncExternalStore } from "react"

/**
 * The home page has one search: the large field in the hero. Once it scrolls under the top
 * bar, a compact copy docks into the bar. The bar hands over the element to dock into; the hero
 * decides when to fill it.
 */
let slot: HTMLElement | null = null
let docked = false
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export function setDockSlot(el: HTMLElement | null) {
  if (slot === el) return
  slot = el
  emit()
}

export function setDocked(next: boolean) {
  if (docked === next) return
  docked = next
  emit()
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

export function useDockSlot() {
  return useSyncExternalStore(
    subscribe,
    () => slot,
    () => null,
  )
}

/** Whether the compact search is in the bar right now, so the bar can make room for it. */
export function useDocked() {
  return useSyncExternalStore(
    subscribe,
    () => docked,
    () => false,
  )
}
