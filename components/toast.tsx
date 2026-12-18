"use client"

import { useEffect, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { AlertCircleIcon, Tick02Icon } from "@hugeicons/core-free-icons"

const PHONE = "@media (max-width: 639px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"

// How long a toast stays, and how long it takes to fade before it goes.
const SHOW_MS = 2200
const LEAVE_MS = 200
// At most this many at once; a burst of copies replaces the oldest.
const MAX = 3

type Tone = "done" | "error"
type Action = { label: string; run: () => void }
type Item = { id: number; message: string; tone: Tone; leaving: boolean; action?: Action; topic?: string }

const listeners = new Set<(message: string, tone: Tone, action?: Action, topic?: string) => void>()

/**
 * Shows a short note at the bottom of the screen: a confirmation such as "Copied", or an error.
 * Toasts never stack up about one thing: a newer one with the same `topic` (say, one saved part)
 * or the same words takes the older one's place, so saving and removing in a row shows one note.
 */
export function toast(message: string, tone: Tone = "done", action?: Action, topic?: string) {
  listeners.forEach((l) => l(message, tone, action, topic))
}

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(8px)" },
  to: { opacity: 1, transform: "none" },
})

/**
 * Where toasts appear. It sits in the browser's top layer as a popover, so a toast also shows
 * above an open sheet (a modal dialog), which would otherwise cover it.
 */
export function Toaster() {
  const [items, setItems] = useState<Item[]>([])
  const [popover, setPopover] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const next = useRef(1)

  useEffect(() => {
    setPopover(typeof HTMLElement !== "undefined" && "showPopover" in HTMLElement.prototype)
  }, [])

  useEffect(() => {
    const timers = new Set<number>()
    const later = (fn: () => void, ms: number) => {
      const t = window.setTimeout(() => {
        timers.delete(t)
        fn()
      }, ms)
      timers.add(t)
    }
    const add = (message: string, tone: Tone, action?: Action, topic?: string) => {
      const id = next.current++
      // One with a button stays longer, long enough to reach it.
      const stay = action ? SHOW_MS * 2 : SHOW_MS
      setItems((list) => {
        const fresh = { id, message, tone, leaving: false, action, topic }
        // Same topic or same words: the new note takes the old one's spot instead of piling on.
        const at = list.findIndex((x) => (topic && x.topic === topic) || x.message === message)
        if (at >= 0) return list.map((x, i) => (i === at ? fresh : x)).filter((x, i) => i === at || !((topic && x.topic === topic) || x.message === message))
        return [...list.slice(-(MAX - 1)), fresh]
      })
      // Re-show the popover so it lands above anything opened since, like a sheet.
      const el = ref.current
      if (el && "showPopover" in el) {
        try {
          if (el.matches(":popover-open")) el.hidePopover()
          el.showPopover()
        } catch {}
      }
      later(() => setItems((list) => list.map((x) => (x.id === id ? { ...x, leaving: true } : x))), stay)
      later(() => setItems((list) => list.filter((x) => x.id !== id)), stay + LEAVE_MS)
    }
    listeners.add(add)
    return () => {
      listeners.delete(add)
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  useEffect(() => {
    const el = ref.current
    if (items.length || !el || !("hidePopover" in el)) return
    try {
      if (el.matches(":popover-open")) el.hidePopover()
    } catch {}
  }, [items.length])

  return (
    <div ref={ref} popover={popover ? "manual" : undefined} {...stylex.props(styles.layer)}>
      <ol role="status" aria-live="polite" {...stylex.props(styles.stack)}>
        {items.map((t) => (
          <li key={t.id} {...stylex.props(styles.toast, t.leaving && styles.leaving)}>
            <HugeiconsIcon icon={t.tone === "error" ? AlertCircleIcon : Tick02Icon} size={15} strokeWidth={t.tone === "error" ? 1.8 : 2} />
            <span {...stylex.props(styles.message)}>{t.message}</span>
            {t.action ? (
              <button
                type="button"
                onClick={() => {
                  t.action?.run()
                  setItems((list) => list.filter((x) => x.id !== t.id))
                }}
                {...stylex.props(styles.action)}
              >
                {t.action.label}
              </button>
            ) : null}
          </li>
        ))}
      </ol>
    </div>
  )
}

const styles = stylex.create({
  // Undo the browser's popover box: no frame, no backdrop, just a spot at the bottom center.
  layer: {
    position: "fixed",
    inset: "auto",
    left: 0,
    right: 0,
    bottom: { default: 24, [PHONE]: "max(16px, env(safe-area-inset-bottom))" },
    margin: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    overflow: "visible",
    width: "auto",
    height: "auto",
    pointerEvents: "none",
    zIndex: 60,
  },
  stack: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 8,
  },
  // Flat and inverted, so it reads on any card without a shadow.
  toast: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    maxWidth: "calc(100vw - 32px)",
    minHeight: 40,
    paddingInline: 16,
    paddingBlock: 10,
    // A pill on one line; a long message wraps to a second line with rounded corners.
    borderRadius: 20,
    backgroundColor: "var(--k-text)",
    color: "var(--k-canvas)",
    fontSize: 13,
    fontWeight: 500,
    boxSizing: "border-box",
    animationName: { default: rise, [REDUCED]: "none" },
    animationDuration: "220ms",
    animationTimingFunction: "cubic-bezier(0.32, 0.72, 0, 1)",
    transitionProperty: "opacity, transform",
    transitionDuration: `${LEAVE_MS}ms`,
  },
  leaving: { opacity: 0, transform: { default: "translateY(4px)", [REDUCED]: "none" } },
  message: { minWidth: 0, lineHeight: "20px", textWrap: "balance" },
  action: {
    flexShrink: 0,
    marginLeft: 4,
    marginRight: -8,
    height: 28,
    paddingInline: 12,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: "nowrap",
    cursor: "pointer",
    pointerEvents: "auto",
  },
})
