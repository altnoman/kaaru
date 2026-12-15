"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"

import type { HeaderProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"
/** The glass rim: a gradient hairline that catches light top-left and dims bottom-right, instead of a solid border. */
const RIM =
  "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.35) 30%, rgba(255, 255, 255, 0.05) 55%, rgba(14, 14, 12, 0.07) 80%, rgba(255, 255, 255, 0.55) 100%)"
/** On the pink accent pieces a dark stop reads as a border: their rim is light only. */
const RIM_LIGHT =
  "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.45) 35%, rgba(255, 255, 255, 0.12) 60%, rgba(255, 255, 255, 0.5) 100%)"
const MASK = "linear-gradient(#000 0 0), linear-gradient(#000 0 0)"

/**
 * Two-line page header: a big light title with the page's controls on the same line (a glass
 * date-range switch and the one accent action, its icon in a glass bead), then the verdict as the
 * subtitle. On phones only the title and verdict stay; pair it with a glass chip row and a tab bar.
 */
export function Header({ title, subtitle, verdict, actions = [], onAction, ranges, rangeId, onRangeChange, rangesLabel = "Date range" }: HeaderProps) {
  const line = verdict ?? subtitle
  const secondary = actions.filter((a) => !a.primary)
  const primary = actions.filter((a) => a.primary)
  return (
    <div {...stylex.props(s.header)}>
      <div {...stylex.props(s.titleLine)}>
        <h1 {...stylex.props(s.h1)}>{title}</h1>
        <div {...stylex.props(s.headActions)}>
          {ranges && ranges.length > 0 ? (
            <span {...stylex.props(s.deskOnly)}>
              <div role="group" aria-label={rangesLabel} {...stylex.props(s.track)}>
                {ranges.map((r) => {
                  const on = r.id === rangeId
                  return (
                    <button key={r.id} type="button" aria-pressed={on} onClick={() => onRangeChange?.(r.id)} {...stylex.props(s.opt, on && s.optOn)}>
                      {r.label}
                    </button>
                  )
                })}
              </div>
            </span>
          ) : null}
          {secondary.map((a) => (
            <span key={a.id} {...stylex.props(s.deskOnly)}>
              <button type="button" onClick={() => onAction?.(a.id)} {...stylex.props(s.pill)}>
                {a.icon ? <HugeiconsIcon icon={a.icon} size={16} strokeWidth={1.6} aria-hidden /> : null}
                <span>{a.label}</span>
              </button>
            </span>
          ))}
          {primary.map((a) => (
            <span key={a.id} {...stylex.props(s.deskOnly)}>
              <button type="button" onClick={() => onAction?.(a.id)} {...stylex.props(s.primary, a.icon && s.primaryIcon)}>
                {a.icon ? (
                  <span aria-hidden {...stylex.props(s.disc)}>
                    <HugeiconsIcon icon={a.icon} size={16} strokeWidth={1.6} aria-hidden />
                  </span>
                ) : null}
                {a.label}
              </button>
            </span>
          ))}
        </div>
      </div>
      {line ? <p {...stylex.props(s.verdict)}>{line}</p> : null}
    </div>
  )
}

const s = stylex.create({
  header: {
    display: "grid",
    gap: 6,
    paddingBottom: { default: 4, [PHONE]: 18 },
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
  },
  titleLine: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" },
  h1: {
    margin: 0,
    fontSize: { default: 42, [PHONE]: 34 },
    fontWeight: { default: 400, [PHONE]: 600 },
    letterSpacing: { default: "-0.03em", [PHONE]: "-0.02em" },
    lineHeight: 1.05,
  },
  headActions: { display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" },
  deskOnly: { display: { default: "inline-flex", [PHONE]: "none" } },
  verdict: { margin: 0, fontSize: 15, color: "#6B6A64", maxWidth: "72ch", lineHeight: 1.45 },

  // The range switch: a glass track like the top bar's pills, the picked range a near-white pill.
  track: {
    position: "relative",
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "center",
    gap: 2,
    padding: { default: 4, [PHONE]: 3 },
    borderRadius: 999,
    backgroundColor: "transparent",
    backgroundImage:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 48%), linear-gradient(135deg, rgba(255, 255, 255, 0.62) 0%, rgba(255, 255, 255, 0.24) 55%, rgba(255, 255, 255, 0.38) 100%)",
    backdropFilter: "blur(18px) saturate(170%)",
    WebkitBackdropFilter: "blur(18px) saturate(170%)",
    maxWidth: "100%",
    "::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage: RIM,
      maskImage: MASK,
      maskClip: "content-box, border-box",
      maskComposite: "exclude",
      pointerEvents: "none",
    },
  },
  opt: {
    position: "relative",
    zIndex: 1,
    flexShrink: 0,
    boxSizing: "border-box",
    height: { default: 40, [PHONE]: 44 },
    paddingInline: { default: 18, [PHONE]: 15 },
    borderRadius: 999,
    borderWidth: 0,
    backgroundColor: { default: "transparent", ":hover": "rgba(255, 255, 255, 0.45)" },
    color: { default: "#3A3A35", ":hover": "#0E0E0C" },
    fontFamily: "inherit",
    fontSize: { default: 14, [PHONE]: 13 },
    fontWeight: "inherit",
    lineHeight: "inherit",
    fontFeatureSettings: "inherit",
    whiteSpace: "nowrap",
    cursor: "pointer",
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
    outlineColor: "#A673EE",
    outlineOffset: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: 2,
    transitionProperty: "background-color, color",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
  },
  optOn: {
    backgroundColor: { default: "rgba(255, 255, 255, 0.88)", ":hover": "rgba(255, 255, 255, 0.88)" },
    color: { default: "#0E0E0C", ":hover": "#0E0E0C" },
  },

  // A quiet pill for any action that isn't the primary one.
  pill: {
    boxSizing: "border-box",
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
    fontFamily: "inherit",
    fontSize: 13,
    fontWeight: "inherit",
    lineHeight: "inherit",
    fontFeatureSettings: "inherit",
    whiteSpace: "nowrap",
    cursor: "pointer",
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
    outlineColor: "#A673EE",
    outlineOffset: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: 2,
    transform: { default: null, ":active": "scale(0.97)" },
  },

  // The one primary action: a pink-into-orchid pill with a light-only glass rim.
  primary: {
    position: "relative",
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: { default: 48, [PHONE]: 50 },
    paddingLeft: 20,
    paddingRight: 22,
    borderRadius: 999,
    borderWidth: 0,
    backgroundColor: "transparent",
    backgroundImage: {
      default: "linear-gradient(115deg, #FFD0E8 0%, #F48ACB 50%, #B98AF7 100%)",
      ":hover": "linear-gradient(115deg, #FFE4F1 0%, #FFD0E8 30%, #F48ACB 72%, #DC8BE6 100%)",
    },
    color: "#0E0E0C",
    fontFamily: "inherit",
    fontSize: 15,
    fontWeight: 400,
    lineHeight: "inherit",
    fontFeatureSettings: "inherit",
    whiteSpace: "nowrap",
    cursor: "pointer",
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
    outlineColor: "#A673EE",
    outlineOffset: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: 2,
    transform: { default: null, ":active": "scale(0.97)" },
    transitionProperty: "background-color, transform",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
    "::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage: RIM_LIGHT,
      maskImage: MASK,
      maskClip: "content-box, border-box",
      maskComposite: "exclude",
      pointerEvents: "none",
    },
  },
  primaryIcon: { paddingLeft: 5, gap: 12 },
  // A glass bead on the pink: a small hard highlight top left, a soft sheen across the top, a
  // clear body, and light caught at the bottom edge where it refracts.
  disc: {
    position: "relative",
    boxSizing: "border-box",
    width: 38,
    height: 38,
    display: "grid",
    placeItems: "center",
    borderRadius: 999,
    backgroundImage:
      "radial-gradient(38% 30% at 32% 22%, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0) 100%), linear-gradient(180deg, rgba(255, 255, 255, 0.42) 0%, rgba(255, 255, 255, 0) 48%), radial-gradient(70% 38% at 50% 100%, rgba(255, 255, 255, 0.55) 0%, rgba(255, 255, 255, 0) 100%), linear-gradient(160deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.04))",
    backdropFilter: "blur(6px) saturate(200%) brightness(1.06)",
    WebkitBackdropFilter: "blur(6px) saturate(200%) brightness(1.06)",
    color: "#0E0E0C",
    "::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage: RIM_LIGHT,
      maskImage: MASK,
      maskClip: "content-box, border-box",
      maskComposite: "exclude",
      pointerEvents: "none",
    },
  },
})
