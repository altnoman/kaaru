import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"

import type { IconButtonProps } from "../_contract"

/**
 * Wirecenter's round icon button: a translucent fill over a 20px blur, no edge. 36px by default with a
 * 44px hit area. "ghost" is a faint ink tint on white, "glass" a white tint on the smoked-glass card,
 * "tile" a dark wash on the sage and lavender tiles over the night photo, "solid" a dark ink tint.
 * "accent" has no drawing of its own and reads as "solid".
 */
export function IconButton({
  icon,
  label,
  tone = "ghost",
  onClick,
  disabled,
  ref,
  hasPopup,
  expanded,
  controls,
  size = 36,
}: IconButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      aria-haspopup={hasPopup}
      aria-expanded={expanded}
      aria-controls={controls}
      disabled={disabled}
      onClick={onClick}
      {...stylex.props(s.base, s[tone === "accent" ? "solid" : tone], s.size(size), disabled && s.disabled)}
    >
      <HugeiconsIcon icon={icon} size={18} strokeWidth={1.6} aria-hidden />
    </button>
  )
}

const s = stylex.create({
  base: {
    appearance: "none",
    borderWidth: 0,
    padding: 0,
    cursor: "pointer",
    borderRadius: 999,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    position: "relative",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    transition: "background-color 140ms, transform 140ms",
    ":active": { transform: "scale(.95)" },
    // The visible circle may be 32 or 36; the hit area is 44.
    "::after": { content: '""', position: "absolute", inset: -4 },
  },
  ghost: {
    backgroundColor: { default: "rgba(16,22,26,.05)", ":hover": "rgba(16,22,26,.09)" },
    color: "#10161A",
  },
  glass: {
    backgroundColor: { default: "rgba(255,255,255,.10)", ":hover": "rgba(255,255,255,.16)" },
    color: "#F3F5F6",
  },
  tile: {
    backgroundColor: { default: "rgba(8,14,18,.28)", ":hover": "rgba(8,14,18,.40)" },
    color: "#FFFFFF",
  },
  solid: {
    backgroundColor: { default: "rgba(16,22,26,.86)", ":hover": "rgba(16,22,26,.76)" },
    color: "#FFFFFF",
  },
  size: (px: number) => ({ width: px, height: px }),
  disabled: { opacity: 0.45, cursor: "default", ":active": { transform: "none" } },
})
