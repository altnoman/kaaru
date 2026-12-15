import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"

import type { IconButtonProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Tieline's round button (the corner arrow on every card): 40 px with a hairline on desktop,
 * 44 px on phones. "glass" frosts over a page wash; "solid" is ink; "accent" is the pink.
 */
export function IconButton({ icon, label, tone = "ghost", onClick, disabled, ref, hasPopup, expanded, controls }: IconButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      aria-haspopup={hasPopup}
      aria-expanded={expanded}
      aria-controls={controls}
      {...stylex.props(s.round, tone === "solid" && s.solid, tone === "accent" && s.accent, tone === "glass" && s.glass)}
    >
      <HugeiconsIcon icon={icon} size={18} strokeWidth={1.6} aria-hidden />
    </button>
  )
}

const s = stylex.create({
  round: {
    boxSizing: "border-box",
    flexShrink: 0,
    width: { default: 40, [PHONE]: 44 },
    height: { default: 40, [PHONE]: 44 },
    padding: 0,
    display: "inline-grid",
    placeItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    backgroundColor: { default: "transparent", ":hover": "#F0EFEA" },
    color: "#0E0E0C",
    cursor: "pointer",
    transitionProperty: "background-color, transform",
    transitionDuration: "160ms",
    transform: { default: null, ":active": "scale(0.97)" },
    outline: { default: "none", ":focus-visible": "2px solid #A673EE" },
    outlineOffset: 2,
    opacity: { default: 1, ":disabled": 0.5 },
  },
  solid: { backgroundColor: { default: "#0E0E0C", ":hover": "#2B2B27" }, borderColor: "#0E0E0C", color: "#FFFFFF" },
  accent: { backgroundColor: { default: "#F48ACB", ":hover": "#DC8BE6" }, borderColor: "transparent", color: "#0E0E0C" },
  glass: {
    backgroundColor: { default: "rgba(252, 252, 250, 0.72)", ":hover": "#FCFCFA" },
    borderColor: "rgba(255,255,255,0.7)",
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
  },
})
