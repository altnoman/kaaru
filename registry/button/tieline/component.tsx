import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"

import type { ButtonProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Tieline's buttons. "accent" (the page's one header action): a pink-into-orchid pill with a light
 * glass rim and the icon in a glass bead. "ink": a black pill. "quiet": a near-white toolbar pill
 * with a hairline, and an optional trailing chevron.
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
}: ButtonProps) {
  const a11y = { "aria-haspopup": hasPopup, "aria-expanded": expanded, "aria-controls": controls }
  if (tone === "quiet")
    return (
      <button ref={ref} type={type} disabled={disabled} onClick={onClick} {...a11y} {...stylex.props(s.base, s.pill)}>
        {icon && <HugeiconsIcon icon={icon} size={16} strokeWidth={1.6} aria-hidden />}
        <span>{label}</span>
        {trailingIcon && <HugeiconsIcon icon={trailingIcon} size={14} strokeWidth={1.6} aria-hidden />}
      </button>
    )
  const accent = tone === "accent"
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      onClick={onClick}
      {...a11y}
      {...stylex.props(s.base, s.primary, accent && s.primaryAccent, accent && s.rim, accent && icon && s.primaryAccentIcon)}
    >
      {icon &&
        (accent ? (
          <span aria-hidden {...stylex.props(s.accentDisc, s.rim)}>
            <HugeiconsIcon icon={icon} size={16} strokeWidth={1.6} aria-hidden />
          </span>
        ) : (
          <HugeiconsIcon icon={icon} size={18} strokeWidth={1.6} aria-hidden />
        ))}
      {label}
      {trailingIcon && <HugeiconsIcon icon={trailingIcon} size={14} strokeWidth={1.6} aria-hidden />}
    </button>
  )
}

const s = stylex.create({
  base: {
    boxSizing: "border-box",
    fontFamily: "inherit",
    lineHeight: 1.45,
    outline: { default: "none", ":focus-visible": "2px solid #A673EE" },
    outlineOffset: 2,
    opacity: { default: 1, ":disabled": 0.5 },
  },
  primary: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: { default: 44, [PHONE]: 50 },
    paddingInline: 20,
    borderRadius: 999,
    borderWidth: 0,
    backgroundColor: { default: "#0E0E0C", ":hover": "#2B2B27" },
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: 500,
    whiteSpace: "nowrap",
    cursor: "pointer",
    transform: { default: null, ":active": "scale(0.97)" },
    transitionProperty: "background-color, transform",
    transitionDuration: "160ms",
  },
  primaryAccent: {
    position: "relative",
    height: { default: 48, [PHONE]: 50 },
    paddingRight: 22,
    fontSize: 15,
    backgroundColor: { default: "transparent", ":hover": "transparent" },
    backgroundImage: {
      default: "linear-gradient(115deg, #FFD0E8 0%, #F48ACB 50%, #B98AF7 100%)",
      ":hover": "linear-gradient(115deg, #FFE4F1 0%, #FFD0E8 30%, #F48ACB 72%, #DC8BE6 100%)",
    },
    color: "#0E0E0C",
    fontWeight: 400,
  },
  primaryAccentIcon: { paddingLeft: 5, gap: 12 },
  // On the pink a dark stop would read as a border, so the rim is light only: a gradient hairline
  // that catches light top left.
  rim: {
    "::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage:
        "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.45) 35%, rgba(255, 255, 255, 0.12) 60%, rgba(255, 255, 255, 0.5) 100%)",
      maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
      maskClip: "content-box, border-box",
      maskComposite: "exclude",
      pointerEvents: "none",
    },
  },
  // A glass bead on the pink: a small hard highlight top left, a soft sheen across the top,
  // a clear body, and light caught at the bottom edge where it refracts.
  accentDisc: {
    position: "relative",
    width: 38,
    height: 38,
    display: "grid",
    placeItems: "center",
    borderRadius: 999,
    backgroundImage: [
      "radial-gradient(38% 30% at 32% 22%, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0) 100%)",
      "linear-gradient(180deg, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0) 48%)",
      "radial-gradient(70% 38% at 50% 100%, rgba(255, 255, 255, 0.55) 0%, rgba(255, 255, 255, 0) 100%)",
      "linear-gradient(160deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.04))",
    ].join(", "),
    backdropFilter: "blur(6px) saturate(200%) brightness(1.06)",
    WebkitBackdropFilter: "blur(6px) saturate(200%) brightness(1.06)",
    color: "#0E0E0C",
  },
  pill: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: { default: 40, [PHONE]: 44 },
    paddingInline: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    backgroundColor: { default: "#FCFCFA", ":hover": "#F0EFEA" },
    color: "#0E0E0C",
    fontSize: 13,
    whiteSpace: "nowrap",
    cursor: "pointer",
    transform: { default: null, ":active": "scale(0.97)" },
  },
})
