"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { AlertCircleIcon, Tick02Icon } from "@hugeicons/core-free-icons"

import { play } from "@/lib/sound"

const PHONE = "@media (max-width: 639px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"

// How long a toast stays, and how long it takes to fade before it goes.
const SHOW_MS = 2200
const LEAVE_MS = 200
// At most this many at once; a burst of copies replaces the oldest.
const MAX = 3
// The deck at rest: each older toast sits this far above the one in front, a little smaller.
const PEEK = 10
const SHRINK = 0.05
// Fanned out on hover or focus, with this much air between them.
const GAP = 8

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
  if (tone === "error") play("error")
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
  // Fanned out while the pointer or focus is on the deck; the timers wait until it's left.
  const [open, setOpen] = useState(false)
  const held = useRef(false)
  held.current = open
  const nodes = useRef(new Map<number, HTMLLIElement>())
  const [sizes, setSizes] = useState<Record<number, { w: number; h: number }>>({})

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
      // While the deck is open the toast waits, and goes a moment after it's left.
      const leave = () => {
        if (held.current) return later(leave, 800)
        setItems((list) => list.map((x) => (x.id === id ? { ...x, leaving: true } : x)))
        later(() => setItems((list) => list.filter((x) => x.id !== id)), LEAVE_MS)
      }
      later(leave, stay)
    }
    listeners.add(add)
    return () => {
      listeners.delete(add)
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  // Each toast's own size, read after layout, to stack and fan them out exactly.
  useLayoutEffect(() => {
    const next: Record<number, { w: number; h: number }> = {}
    let changed = false
    for (const t of items) {
      const el = nodes.current.get(t.id)
      if (!el) continue
      const w = el.offsetWidth
      const h = el.scrollHeight
      next[t.id] = { w, h }
      if (sizes[t.id]?.w !== w || sizes[t.id]?.h !== h) changed = true
    }
    if (changed || Object.keys(sizes).length !== Object.keys(next).length) setSizes(next)
  })

  useEffect(() => {
    if (!items.length) setOpen(false)
  }, [items.length])

  useEffect(() => {
    const el = ref.current
    if (items.length || !el || !("hidePopover" in el)) return
    try {
      if (el.matches(":popover-open")) el.hidePopover()
    } catch {}
  }, [items.length])

  // Newest first: index 0 is the one in front.
  const order = [...items].reverse()
  const deckW = Math.max(0, ...order.map((t) => sizes[t.id]?.w ?? 0))
  const deckH = order.length
    ? open
      ? order.reduce((sum, t) => sum + (sizes[t.id]?.h ?? 40), 0) + GAP * (order.length - 1)
      : (sizes[order[0].id]?.h ?? 40) + PEEK * (order.length - 1)
    : 0

  return (
    <div ref={ref} popover={popover ? "manual" : undefined} {...stylex.props(styles.layer)}>
      {/* A deck: the newest in front, older ones tucked behind it, fanned out on hover or focus. */}
      <ol
        role="status"
        aria-live="polite"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setOpen(false)}
        {...stylex.props(styles.stack, styles.deck(deckW, deckH))}
      >
        {order.map((t, i) => {
          const size = sizes[t.id]
          const front = sizes[order[0].id]?.h ?? 40
          const y = open ? -order.slice(0, i).reduce((sum, x) => sum + (sizes[x.id]?.h ?? 40) + GAP, 0) : -i * PEEK
          const scale = open ? 1 : 1 - i * SHRINK
          const behind = !open && i > 0
          return (
            <li
              key={t.id}
              ref={(el) => {
                if (el) nodes.current.set(t.id, el)
                else nodes.current.delete(t.id)
              }}
              aria-hidden={behind || undefined}
              {...stylex.props(
                styles.toast,
                // Each card further back is a little fainter, so the pile reads at a glance.
                styles.place(y, scale, MAX - i, behind ? front : size ? size.h : null, behind ? 1 - i * 0.28 : 1),
                t.leaving && styles.leaving,
              )}
            >
              <span {...stylex.props(styles.inner, behind && styles.innerHidden)}>
                <HugeiconsIcon icon={t.tone === "error" ? AlertCircleIcon : Tick02Icon} size={15} strokeWidth={t.tone === "error" ? 1.8 : 2} />
                <span {...stylex.props(styles.message)}>{t.message}</span>
                {t.action ? (
                  <button
                    type="button"
                    tabIndex={behind ? -1 : undefined}
                    onClick={() => {
                      t.action?.run()
                      setItems((list) => list.filter((x) => x.id !== t.id))
                    }}
                    {...stylex.props(styles.action)}
                  >
                    {t.action.label}
                  </button>
                ) : null}
              </span>
            </li>
          )
        })}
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
  // Sized to the deck, centered, so hovering anywhere on it (gaps included) keeps it open.
  stack: {
    position: "relative",
    listStyle: "none",
    marginBlock: 0,
    marginInline: "auto",
    padding: 0,
    pointerEvents: "auto",
    transitionProperty: "height",
    transitionDuration: "200ms",
    transitionTimingFunction: "cubic-bezier(0.32, 0.72, 0, 1)",
  },
  deck: (w: number, h: number) => ({ width: w, height: h }),
  // Flat and inverted, so it reads on any card without a shadow.
  toast: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    marginInline: "auto",
    width: "max-content",
    overflow: "hidden",
    transformOrigin: "50% 100%",
    maxWidth: "calc(100vw - 32px)",
    minHeight: 40,
    paddingInline: 0,
    paddingBlock: 0,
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
    transitionProperty: "opacity, transform, height",
    transitionDuration: "220ms",
    transitionTimingFunction: "cubic-bezier(0.32, 0.72, 0, 1)",
  },
  place: (y: number, scale: number, z: number, h: number | null, fade: number) => ({
    transform: `translateY(${y}px) scale(${scale})`,
    zIndex: z,
    opacity: fade,
    height: h == null ? "auto" : h,
  }),
  // The content row; behind the front toast it fades so only the card's edge shows.
  inner: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    minHeight: 40,
    paddingInline: 16,
    paddingBlock: 10,
    boxSizing: "border-box",
    transitionProperty: "opacity",
    transitionDuration: "160ms",
  },
  innerHidden: { opacity: 0 },
  // A plain fade: the deck already owns each toast's position.
  leaving: { opacity: 0 },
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
