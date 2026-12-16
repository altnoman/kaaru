import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"

import type { ButtonProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Wirecenter's pill buttons: a translucent fill over a 20px blur, no edge and no highlight.
 * "accent": a bright white tint, the one main action on the smoked-glass card over the night photo.
 * "ink": a dark ink tint with white text, the main action in a sheet. "quiet": a faint ink tint on white.
 * 38px tall (44 on phones), presses down to 97%.
 */
export function Button({
  label,
  icon,
  trailingIcon,
  tone = "accent",
  onClick,
  type = "button",
  disabled,
  ref,
  hasPopup,
  expanded,
  controls,
  stretch = false,
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-haspopup={hasPopup}
      aria-expanded={expanded}
      aria-controls={controls}
      {...stylex.props(s.base, tone === "accent" ? s.accent : tone === "ink" ? s.ink : s.quiet, stretch && s.stretch, disabled && s.disabled)}
    >
      {icon && <HugeiconsIcon icon={icon} size={16} strokeWidth={1.6} aria-hidden />}
      {label}
      {trailingIcon && <HugeiconsIcon icon={trailingIcon} size={16} strokeWidth={1.6} aria-hidden />}
    </button>
  )
}

const s = stylex.create({
  base: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: { default: 38, [PHONE]: 44 },
    paddingInline: 16,
    borderRadius: 999,
    fontFamily: "inherit",
    fontSize: 14,
    fontWeight: 600,
    whiteSpace: "nowrap",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    transition: "background-color 140ms, transform 140ms",
    ":active": { transform: "scale(.97)" },
  },
  // The one main action on the smoked-glass card (night).
  accent: {
    backgroundColor: { default: "rgba(255,255,255,.20)", ":hover": "rgba(255,255,255,.27)" },
    color: "#F3F5F6",
  },
  // The main action on light surfaces: a dark tint.
  ink: {
    backgroundColor: { default: "rgba(16,22,26,.86)", ":hover": "rgba(16,22,26,.76)" },
    color: "#FFFFFF",
  },
  // On white cards and sheets: a faint ink tint.
  quiet: {
    backgroundColor: { default: "rgba(16,22,26,.05)", ":hover": "rgba(16,22,26,.09)" },
    color: "#10161A",
  },
  stretch: { width: "100%" },
  disabled: { opacity: 0.45, cursor: "default", ":active": { transform: "none" } },
})
