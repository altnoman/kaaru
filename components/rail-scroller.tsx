"use client"

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons"

// Hover scroll speed, in px per second, reached after a short ease-in so it never jumps.
const SPEED = 90
const EASE_MS = 500
const REDUCED = "@media (prefers-reduced-motion: reduce)"

/**
 * The rail's scroll box, with a hint at the bottom while more of the list is out of view. The
 * hint names the sections still below; resting the pointer on it scrolls the rail down slowly (and on the up button, up),
 * and clicking it (or Enter) moves down most of a screen.
 */
export function RailScroller({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef<number | null>(null)
  const [below, setBelow] = useState<string[] | null>(null)
  const [rolling, setRolling] = useState<0 | 1 | -1>(0)
  // Scrolled down from the top: the top edge blurs out and an up button shows.
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  // Bring the current page's link into view, so the rail always shows where you are. Only the
  // rail scrolls, never the page, and a link already in view stays put.
  useEffect(() => {
    const el = box.current
    const on = el?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!el || !on) return
    const top = on.getBoundingClientRect().top - el.getBoundingClientRect().top + el.scrollTop
    const inView = top >= el.scrollTop && top + on.offsetHeight <= el.scrollTop + el.clientHeight - 96
    if (!inView) el.scrollTop = Math.max(0, top - el.clientHeight / 3)
  }, [pathname])

  // Which section headings sit under the visible part; null once the end is in view.
  const measure = useCallback(() => {
    const el = box.current
    if (!el) return
    setScrolled(el.scrollTop > 8)
    const bottom = el.scrollTop + el.clientHeight
    if (el.scrollHeight - bottom < 4) {
      setBelow(null)
      return
    }
    const names = [...el.querySelectorAll("h2")]
      .filter((h) => h.offsetTop > bottom - 24)
      .map((h) => h.textContent?.trim() ?? "")
      .filter(Boolean)
    setBelow((prev) => (prev && prev.join() === names.join() ? prev : names))
  }, [])

  useEffect(() => {
    const el = box.current
    if (!el) return
    measure()
    el.addEventListener("scroll", measure, { passive: true })
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => {
      el.removeEventListener("scroll", measure)
      ro.disconnect()
    }
  }, [measure])

  const stop = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    frame.current = null
    setRolling(0)
  }, [])

  const start = useCallback((dir: 1 | -1 = 1) => {
    const el = box.current
    if (!el || frame.current !== null) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    setRolling(dir)
    const began = performance.now()
    let last = began
    // Sub-pixel steps add up here, since scrollTop rounds on some screens.
    let carry = 0
    const tick = (now: number) => {
      const ramp = Math.min(1, (now - began) / EASE_MS)
      carry += (SPEED * ramp * (now - last)) / 1000
      last = now
      const step = Math.floor(carry)
      if (step > 0) {
        el.scrollTop += step * dir
        carry -= step
      }
      if (dir === 1 ? el.scrollTop + el.clientHeight >= el.scrollHeight - 1 : el.scrollTop <= 0) {
        stop()
        return
      }
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }, [stop])

  useEffect(() => stop, [stop])

  const jump = () => {
    const el = box.current
    if (!el) return
    stop()
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollBy({ top: el.clientHeight * 0.7, behavior: smooth ? "smooth" : "auto" })
  }

  const toTop = () => {
    const el = box.current
    if (!el) return
    stop()
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" })
  }

  // Short enough for the 208px rail: "Charts and 2 more", "Looks below".
  const label = !below || below.length === 0 ? "More below" : below.length === 1 ? `${below[0]} below` : `${below[0]} and ${below.length - 1} more`

  return (
    <div {...stylex.props(styles.frame, stylex.defaultMarker())}>
      <div ref={box} {...stylex.props(styles.box, below && styles.fade, scrolled && styles.fadeTop, below && scrolled && styles.fadeBoth)}>
        {children}
      </div>
      {/* A soft blur over the top edge, strongest at the very top, gone 48px down. */}
      <span aria-hidden {...stylex.props(styles.blur, scrolled && styles.blurOn)} />
      {scrolled && (
        <button
          type="button"
          onClick={toTop}
          onPointerEnter={(e) => e.pointerType === "mouse" && start(-1)}
          onPointerLeave={stop}
          onBlur={stop}
          aria-label="Scroll the list back to the top"
          data-tip="Back to the top · rest here to scroll up"
          {...stylex.props(styles.up, styles.reveal, rolling === -1 && styles.hintRolling)}
        >
          <HugeiconsIcon icon={ArrowUp01Icon} size={16} strokeWidth={1.6} />
        </button>
      )}
      {below && (
        <button
          type="button"
          onClick={jump}
          onPointerEnter={(e) => e.pointerType === "mouse" && start(1)}
          onPointerLeave={stop}
          onBlur={stop}
          aria-label={`Scroll the list down. ${label}`}
          {...stylex.props(styles.hint, styles.reveal, rolling === 1 && styles.hintRolling)}
        >
          <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={1.6} {...stylex.props(styles.arrow, rolling === 1 && styles.arrowStill)} />
          <span {...stylex.props(styles.hintText)}>{label}</span>
        </button>
      )}
    </div>
  )
}

const nudge = stylex.keyframes({
  "0%, 100%": { transform: "translateY(0)" },
  "50%": { transform: "translateY(2px)" },
})

const styles = stylex.create({
  frame: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    maxHeight: "inherit",
    minHeight: 0,
  },
  box: {
    minHeight: 0,
    overflowY: "auto",
    overscrollBehavior: "contain",
    // No visible bar: with "always show scroll bars" on, it sat on top of the counts and cut them
    // off. The hint below shows there is more instead.
    scrollbarWidth: "none",
    "::-webkit-scrollbar": { display: "none" },
    // Never sideways: with overflowY auto, overflowX would compute to auto too, and anything
    // wider than the rail would make it scroll left and right.
    overflowX: "hidden",
    paddingBottom: 56,
    // Tabbing down the rail stops with the focused link above the fade and the hint.
    scrollPaddingTop: 4,
    scrollPaddingBottom: 104,
  },
  // The list fades out under the hint instead of being cut by its edge.
  fade: {
    maskImage: "linear-gradient(to bottom, #000 calc(100% - 96px), transparent calc(100% - 16px))",
  },
  fadeTop: {
    maskImage: "linear-gradient(to bottom, transparent 0, #000 40px)",
  },
  fadeBoth: {
    maskImage: "linear-gradient(to bottom, transparent 0, #000 40px, #000 calc(100% - 96px), transparent calc(100% - 16px))",
  },
  blur: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 48,
    pointerEvents: "none",
    backdropFilter: "blur(6px)",
    maskImage: "linear-gradient(to bottom, #000 0, transparent 100%)",
    opacity: 0,
    transitionProperty: "opacity",
    transitionDuration: "160ms",
  },
  blurOn: { opacity: 1 },
  up: {
    position: "absolute",
    top: 4,
    left: "50%",
    transform: "translateX(-50%)",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 32,
    height: 32,
    padding: 0,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-tint)" },
    color: { default: "var(--k-muted)", ":hover": "var(--k-text)" },
    cursor: "pointer",
    transitionProperty: "background-color, color, opacity",
    transitionDuration: "120ms",
    ":focus-visible": { outline: "2px solid var(--k-focus)", outlineOffset: 2 },
  },
  hint: {
    position: "absolute",
    left: 0,
    bottom: 8,
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    maxWidth: "100%",
    height: 32,
    paddingLeft: 10,
    paddingRight: 14,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-tint)" },
    color: { default: "var(--k-muted)", ":hover": "var(--k-text)" },
    font: "inherit",
    fontSize: 13,
    cursor: "pointer",
    transitionProperty: "background-color, color, opacity",
    transitionDuration: "120ms",
    ":focus-visible": { outline: "2px solid var(--k-focus)", outlineOffset: 2 },
  },
  // Shown while the pointer is over the rail or focus is in it; always on screens without hover.
  reveal: {
    opacity: {
      default: 1,
      "@media (hover: hover)": {
        default: 0,
        [stylex.when.ancestor(":hover")]: 1,
        [stylex.when.ancestor(":focus-within")]: 1,
      },
    },
  },
  hintRolling: { backgroundColor: "var(--k-tint)", color: "var(--k-text)", opacity: 1 },
  hintText: { minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  arrow: {
    flexShrink: 0,
    animationName: { default: nudge, [REDUCED]: "none" },
    animationDuration: "1.6s",
    animationTimingFunction: "ease-in-out",
    animationIterationCount: "infinite",
  },
  arrowStill: { animationName: "none" },
})
