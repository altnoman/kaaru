import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"

import type { IconButtonProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Dialplan's round button: a flat gray disc with an ink glyph, no edge. "ghost" is the gray field fill
 * on cards; "glass" is a white disc for a frosted card or the canvas; "tile" is the pale well fill for
 * inner sections. 36px (44 on phones), or 32 and 44 by `size`; presses to 97%.
 * "solid" and "accent" are not drawn in this look and take the gray fill.
 */
export function IconButton({ icon, label, tone = "ghost", onClick, disabled, ref, hasPopup, expanded, controls, size = 36 }: IconButtonProps) {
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
      {...stylex.props(
        s.round,
        size === 32 && s.r32,
        size === 44 && s.r44,
        tone === "glass" && s.panel,
        tone === "tile" && s.well,
        disabled && s.disabled,
      )}
    >
      <HugeiconsIcon icon={icon} size={size === 32 ? 16 : 18} strokeWidth={1.6} aria-hidden />
    </button>
  )
}

const s = stylex.create({
  round: {
    appearance: "none",
    borderWidth: 0,
    padding: 0,
    cursor: "pointer",
    display: "inline-grid",
    placeItems: "center",
    flexShrink: 0,
    width: { default: 36, [PHONE]: 44 },
    height: { default: 36, [PHONE]: 44 },
    borderRadius: 999,
    backgroundColor: { default: "#ECECEB", ":hover": "#E2E2E1" },
    color: "#232322",
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
    ":active": { transform: "scale(0.97)" },
    outline: { default: "none", ":focus-visible": "2px solid #232322" },
    outlineOffset: 2,
  },
  r32: { width: 32, height: 32 },
  r44: { width: 44, height: 44 },
  panel: { backgroundColor: { default: "#FFFFFF", ":hover": "#F4F4F3" } },
  well: { backgroundColor: { default: "#F4F4F3", ":hover": "#ECECEB" } },
  disabled: { opacity: 0.45, cursor: "default", ":active": { transform: "none" } },
})
