"use client"

import { useSyncExternalStore } from "react"

/**
 * Kaaru's interface sounds, made on the fly with Web Audio (no files to load). Each kind of control
 * has its own short sound; all are quiet, and all can be turned off in Account > Preferences.
 */
export type SoundKind = "button" | "link" | "toggle" | "pill" | "menu" | "save" | "delete" | "chime" | "error"

export type SoundPrefs = { sounds: boolean; clickSounds: boolean; notifySound: boolean }
const KEY = "kaaru-sound"
const DEFAULTS: SoundPrefs = { sounds: true, clickSounds: true, notifySound: true }
let cache: SoundPrefs | null = null
const listeners = new Set<() => void>()

function read(): SoundPrefs {
  if (cache) return cache
  try {
    cache = { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<SoundPrefs>) }
  } catch {
    cache = DEFAULTS
  }
  return cache
}

export function setSoundPrefs(next: Partial<SoundPrefs>) {
  cache = { ...read(), ...next }
  try {
    localStorage.setItem(KEY, JSON.stringify(cache))
  } catch {}
  listeners.forEach((l) => l())
}

export function useSoundPrefs() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    read,
    () => DEFAULTS,
  )
}

let ctx: AudioContext | null = null
function audio() {
  if (typeof window === "undefined") return null
  if (!ctx) {
    const A = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!A) return null
    ctx = new A()
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {})
  return ctx
}

type Tone = { f: number; to?: number; at?: number; dur: number; type?: OscillatorType; gain?: number }

// Short, soft shapes: a quick attack and an exponential fall, so nothing clicks or rings on.
const SOUNDS: Record<SoundKind, Tone[]> = {
  button: [{ f: 520, to: 440, dur: 0.06, type: "sine", gain: 0.5 }],
  link: [{ f: 880, to: 980, dur: 0.05, type: "sine", gain: 0.3 }],
  toggle: [
    { f: 620, dur: 0.04, type: "triangle", gain: 0.35 },
    { f: 930, at: 0.045, dur: 0.05, type: "triangle", gain: 0.3 },
  ],
  pill: [{ f: 740, to: 700, dur: 0.045, type: "triangle", gain: 0.32 }],
  menu: [{ f: 400, to: 560, dur: 0.08, type: "sine", gain: 0.4 }],
  save: [
    { f: 660, dur: 0.06, type: "sine", gain: 0.4 },
    { f: 990, at: 0.06, dur: 0.1, type: "sine", gain: 0.35 },
  ],
  delete: [{ f: 420, to: 260, dur: 0.12, type: "sine", gain: 0.45 }],
  chime: [
    { f: 784, dur: 0.35, type: "sine", gain: 0.4 },
    { f: 1046.5, at: 0.12, dur: 0.45, type: "sine", gain: 0.35 },
    { f: 1568, at: 0.24, dur: 0.6, type: "sine", gain: 0.18 },
  ],
  error: [
    { f: 300, dur: 0.08, type: "triangle", gain: 0.4 },
    { f: 240, at: 0.09, dur: 0.12, type: "triangle", gain: 0.4 },
  ],
}

const VOLUME = 0.09

export function play(kind: SoundKind) {
  const p = read()
  if (!p.sounds) return
  if (kind === "chime" ? !p.notifySound : !p.clickSounds) return
  const a = audio()
  if (!a) return
  const t0 = a.currentTime + 0.005
  const out = a.createGain()
  out.gain.value = VOLUME
  out.connect(a.destination)
  for (const t of SOUNDS[kind]) {
    const o = a.createOscillator()
    const g = a.createGain()
    const start = t0 + (t.at ?? 0)
    o.type = t.type ?? "sine"
    o.frequency.setValueAtTime(t.f, start)
    if (t.to) o.frequency.exponentialRampToValueAtTime(t.to, start + t.dur)
    g.gain.setValueAtTime(0.0001, start)
    g.gain.exponentialRampToValueAtTime(t.gain ?? 0.4, start + 0.006)
    g.gain.exponentialRampToValueAtTime(0.0001, start + t.dur)
    o.connect(g).connect(out)
    o.start(start)
    o.stop(start + t.dur + 0.02)
  }
}

/** Which sound a clicked element makes: its data-sound, or one picked from what it is. */
export function soundFor(el: Element): SoundKind | null {
  const tagged = el.closest<HTMLElement>("[data-sound]")
  if (tagged) {
    const k = tagged.dataset.sound
    return k === "none" ? null : ((k as SoundKind) in SOUNDS ? (k as SoundKind) : "button")
  }
  const c = el.closest<HTMLElement>("a[href], button, [role=button], [role=switch], [role=radio], [role=tab], [role=option], [role=menuitem], summary, input[type=checkbox], input[type=radio], select")
  if (!c || (c as HTMLButtonElement).disabled || c.getAttribute("aria-disabled") === "true") return null
  const role = c.getAttribute("role")
  if (role === "switch" || (c as HTMLInputElement).type === "checkbox") return "toggle"
  if (role === "radio" || role === "tab" || role === "option" || (c as HTMLInputElement).type === "radio") return "pill"
  if (role === "menuitem" || c.getAttribute("aria-haspopup")) return "menu"
  if (c.tagName === "A") return "link"
  return "button"
}
