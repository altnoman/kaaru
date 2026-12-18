"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ComputerIcon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons"

import { setThemeChoice, THEME_LABEL, THEME_ORDER, useThemeChoice } from "@/lib/theme"

const ICON = { light: Sun03Icon, dark: Moon02Icon, system: ComputerIcon }

/** One button that steps through Light, Dark and Device default; the icon shows the one in use. */
export function ThemeToggle() {
  const choice = useThemeChoice()
  const next = THEME_ORDER[(THEME_ORDER.indexOf(choice) + 1) % THEME_ORDER.length]
  return (
    <button
      type="button"
      onClick={() => setThemeChoice(next)}
      data-hover-item=""
      data-sound="toggle"
      aria-label={`Theme: ${THEME_LABEL[choice]}. Switch to ${THEME_LABEL[next]}`}
      data-tip={`${THEME_LABEL[choice]} theme`}
      {...stylex.props(styles.button)}
    >
      {/* The server draws "Device default"; the saved choice takes over right after hydration. */}
      <HugeiconsIcon icon={ICON[choice]} size={18} strokeWidth={1.6} />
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
})
