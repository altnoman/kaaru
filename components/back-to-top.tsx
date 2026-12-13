"use client"

import { useEffect, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUp01Icon } from "@hugeicons/core-free-icons"

const PHONE = "@media (max-width: 639px)"

/**
 * A pill in the bottom-right corner that appears once the first screen of rows has scrolled
 * away, and takes the page back to the top.
 */
export function BackToTop() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    const check = () => setShow(window.scrollY > window.innerHeight)
    check()
    window.addEventListener("scroll", check, { passive: true })
    window.addEventListener("resize", check)
    return () => {
      window.removeEventListener("scroll", check)
      window.removeEventListener("resize", check)
    }
  }, [])

  const up = () => {
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" })
  }

  return (
    <button
      type="button"
      onClick={up}
      aria-hidden={!show}
      tabIndex={show ? 0 : -1}
      {...stylex.props(styles.button, show && styles.shown)}
    >
      <HugeiconsIcon icon={ArrowUp01Icon} size={16} strokeWidth={1.6} />
      <span {...stylex.props(styles.label)}>Back to top</span>
    </button>
  )
}

const styles = stylex.create({
  button: {
    position: "fixed",
    right: { default: "max(24px, env(safe-area-inset-right))", [PHONE]: "max(16px, env(safe-area-inset-right))" },
    bottom: { default: 24, [PHONE]: 16 },
    zIndex: 15,
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 40,
    paddingLeft: 12,
    paddingRight: { default: 16, [PHONE]: 12 },
    // Floats over the grid, so one hairline instead of a shadow.
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 999,
    backgroundColor: { default: "var(--k-raised)", ":hover": "var(--k-fill)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    opacity: 0,
    transform: "translateY(8px)",
    pointerEvents: "none",
    transitionProperty: "opacity, transform, background-color",
    transitionDuration: "180ms",
    transitionTimingFunction: "ease-out",
    ":focus-visible": { outline: "2px solid var(--k-focus)", outlineOffset: 2 },
  },
  shown: { opacity: 1, transform: "translateY(0)", pointerEvents: "auto" },
  // Phones get the arrow alone, so the pill doesn't cover a card's name.
  label: { display: { default: "inline", [PHONE]: "none" } },
})
