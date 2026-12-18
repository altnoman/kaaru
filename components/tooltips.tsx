"use client"

import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import * as stylex from "@stylexjs/stylex"

type Tip = { text: string; x: number; y: number; below: boolean }

/**
 * One tooltip for the whole site. Any control with a data-tip attribute gets it on hover (after a
 * short rest) and on keyboard focus; an empty data-tip reads the control's aria-label instead, so
 * icon buttons need no second copy of their name. Touch shows none: a tap already acts.
 */
export function Tooltips() {
  const [tip, setTip] = useState<Tip | null>(null)
  const timer = useRef<number | null>(null)
  const current = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const textOf = (el: HTMLElement) => el.dataset.tip || el.getAttribute("aria-label") || ""
    const show = (el: HTMLElement) => {
      const text = textOf(el)
      if (!text) return
      const r = el.getBoundingClientRect()
      // Above the control, or below it when there is no room above (the top bar).
      const below = r.top < 56
      setTip({ text, x: r.left + r.width / 2, y: below ? r.bottom + 8 : r.top - 8, below })
    }
    const clear = () => {
      if (timer.current) window.clearTimeout(timer.current)
      timer.current = null
      current.current = null
      setTip(null)
    }
    const over = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-tip]")
      if (el === current.current) return
      clear()
      if (!el) return
      current.current = el
      timer.current = window.setTimeout(() => show(el), 450)
    }
    const focus = (e: FocusEvent) => {
      const el = (e.target as HTMLElement).closest?.<HTMLElement>("[data-tip]")
      if (!el || !el.matches(":focus-visible")) return
      clear()
      current.current = el
      show(el)
    }
    const key = (e: KeyboardEvent) => e.key === "Escape" && clear()
    document.addEventListener("pointerover", over)
    document.addEventListener("focusin", focus)
    document.addEventListener("focusout", clear)
    document.addEventListener("pointerdown", clear)
    document.addEventListener("keydown", key)
    window.addEventListener("scroll", clear, { passive: true })
    return () => {
      document.removeEventListener("pointerover", over)
      document.removeEventListener("focusin", focus)
      document.removeEventListener("focusout", clear)
      document.removeEventListener("pointerdown", clear)
      document.removeEventListener("keydown", key)
      window.removeEventListener("scroll", clear)
    }
  }, [])

  if (!tip) return null
  return createPortal(
    <div
      role="tooltip"
      {...stylex.props(styles.tip, tip.below && styles.below)}
      style={{ left: Math.min(Math.max(tip.x, 90), window.innerWidth - 90), top: tip.y }}
    >
      {tip.text}
    </div>,
    document.body,
  )
}

const fade = stylex.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } })

const styles = stylex.create({
  tip: {
    position: "fixed",
    zIndex: 100,
    transform: "translate(-50%, -100%)",
    maxWidth: 220,
    paddingBlock: 6,
    paddingInline: 10,
    borderRadius: 8,
    backgroundColor: "var(--k-text)",
    color: "var(--k-canvas)",
    fontSize: 12,
    lineHeight: "16px",
    fontWeight: 500,
    textAlign: "center",
    pointerEvents: "none",
    animationName: { default: fade, "@media (prefers-reduced-motion: reduce)": "none" },
    animationDuration: "120ms",
  },
  below: { transform: "translate(-50%, 0)" },
})
