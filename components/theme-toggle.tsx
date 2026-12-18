"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons"

export function ThemeToggle() {
  const toggle = () => {
    const root = document.documentElement
    const current =
      root.dataset.theme ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    const next = current === "dark" ? "light" : "dark"
    root.dataset.theme = next
    // The browser's own bar follows too, not the system setting.
    document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", next === "dark" ? "#000000" : "#ffffff"))
    try {
      localStorage.setItem("kaaru-theme", next)
    } catch {}
  }
  return (
    <button type="button" onClick={toggle} data-hover-item="" aria-label="Switch light or dark" data-tip="" {...stylex.props(styles.button)}>
      <span {...stylex.props(styles.sun)}>
        <HugeiconsIcon icon={Moon02Icon} size={18} strokeWidth={1.6} />
      </span>
      <span {...stylex.props(styles.moon)}>
        <HugeiconsIcon icon={Sun03Icon} size={18} strokeWidth={1.6} />
      </span>
    </button>
  )
}

const styles = stylex.create({
  button: {
    display: "inline-grid",
    placeItems: "center",
    flexShrink: 0,
    width: 36,
    height: 36,
    padding: 0,
    borderWidth: 0,
    borderRadius: 999,
    // No hover fill of its own: the flying highlight (components/flying-hover.tsx) is the hover.
    backgroundColor: "transparent",
    color: "var(--k-text)",
    cursor: "pointer",
    transitionProperty: "background-color",
    transitionDuration: "120ms",
  },
  // Shows the moon in light mode and the sun in dark mode, by color-scheme.
  sun: { display: "var(--k-show-light, inline-flex)" },
  moon: { display: "var(--k-show-dark, none)" },
})
