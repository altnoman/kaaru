import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"

import type { ButtonProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Dialplan's buttons. "accent" (and "ink", the main action in a sheet) is the one recommended action:
 * a peach pill with its icon in a small sunset disc, never a black slab. "quiet" is a gray pill.
 * `plain` is a text action, underlined in a faint gray that turns ink on hover. Every pill presses to 97%.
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
  size = "m",
  plain = false,
}: ButtonProps) {
  const a11y = {
    ref,
    type,
    disabled,
    onClick,
    "aria-haspopup": hasPopup,
    "aria-expanded": expanded,
    "aria-controls": controls,
  }
  if (plain) {
    return (
      <button {...a11y} {...stylex.props(s.text, disabled && s.disabled)}>
        {label}
      </button>
    )
  }
  if (tone === "quiet") {
    return (
      <button {...a11y} {...stylex.props(s.quiet, stretch && s.block, disabled && s.disabled)}>
        {icon && <HugeiconsIcon icon={icon} size={16} strokeWidth={1.6} aria-hidden />}
        {label}
        {trailingIcon && <HugeiconsIcon icon={trailingIcon} size={16} strokeWidth={1.6} aria-hidden />}
      </button>
    )
  }
  const sm = size === "s"
  return (
    <button
      {...a11y}
      {...stylex.props(s.primary, sm && s.primarySm, !icon && (sm ? s.primaryBareSm : s.primaryBare), stretch && s.block, disabled && s.disabled)}
    >
      {icon && (
        <span aria-hidden {...stylex.props(s.disc)}>
          <HugeiconsIcon icon={icon} size={14} strokeWidth={1.6} />
        </span>
      )}
      {label}
      {trailingIcon && <HugeiconsIcon icon={trailingIcon} size={16} strokeWidth={1.6} aria-hidden />}
    </button>
  )
}

const s = stylex.create({
  primary: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: { default: 44, [PHONE]: 48 },
    paddingLeft: 8,
    paddingRight: 20,
    borderRadius: 999,
    backgroundColor: { default: "#FDE3D3", ":hover": "#FBD5C0" },
    color: "#232322",
    fontFamily: "inherit",
    fontSize: 14,
    fontWeight: 500,
    whiteSpace: "nowrap",
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
    ":active": { transform: "scale(0.97)" },
    outline: { default: "none", ":focus-visible": "2px solid #232322" },
    outlineOffset: 2,
  },
  disc: {
    display: "grid",
    placeItems: "center",
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)",
    color: "#FFFFFF",
    flexShrink: 0,
  },
  primaryBare: { paddingLeft: 20 },
  primaryBareSm: { paddingLeft: 16 },
  primarySm: { height: { default: 36, [PHONE]: 44 }, paddingLeft: 6, paddingRight: 16, fontSize: 13 },
  quiet: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: { default: 34, [PHONE]: 44 },
    paddingInline: { default: 14, [PHONE]: 16 },
    borderRadius: 999,
    backgroundColor: { default: "#ECECEB", ":hover": "#E2E2E1" },
    color: "#232322",
    fontFamily: "inherit",
    fontSize: { default: 13, [PHONE]: 14 },
    whiteSpace: "nowrap",
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
    ":active": { transform: "scale(0.97)" },
    outline: { default: "none", ":focus-visible": "2px solid #232322" },
    outlineOffset: 2,
  },
  text: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    cursor: "pointer",
    color: "#232322",
    fontFamily: "inherit",
    fontSize: { default: 13, [PHONE]: 14 },
    textDecorationLine: "underline",
    textDecorationColor: { default: "#A6A6A2", ":hover": "#232322" },
    textUnderlineOffset: "3px",
    whiteSpace: "nowrap",
    minHeight: { default: 24, [PHONE]: 44 },
    outline: { default: "none", ":focus-visible": "2px solid #232322" },
    outlineOffset: 2,
  },
  block: { width: "100%" },
  disabled: { opacity: 0.45, cursor: "default", ":active": { transform: "none" } },
})
