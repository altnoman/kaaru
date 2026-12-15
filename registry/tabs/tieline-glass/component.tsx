"use client"

import * as stylex from "@stylexjs/stylex"

import type { TabsProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"

/**
 * Segmented pills made to sit on the page wash: a frosted glass track with a light-catching rim,
 * the picked option a near-white pill. Toggle buttons in a group (aria-pressed). When the options
 * outgrow their space the row scrolls sideways instead of shrinking. Counts are not drawn; they are read out with the label.
 */
export function Tabs({ items, value, onChange, label }: TabsProps) {
  return (
    <div role="group" aria-label={label} {...stylex.props(s.track)}>
      {items.map((o) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            aria-label={o.count !== undefined ? `${o.label}, ${o.count.toLocaleString("en-US")}` : undefined}
            onClick={() => onChange(o.id)}
            {...stylex.props(s.opt, on && s.optOn)}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

const s = stylex.create({
  // Same glass as a top bar's pill tracks; the rim is a gradient hairline, not a border.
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
    // Tieline scrolls the row sideways on phones; here it scrolls at any width once the options
    // outgrow their space, so long or many options never spill out of the track.
    overflowX: "auto",
    scrollbarWidth: "none",
    overscrollBehaviorX: "contain",
    color: "#0E0E0C",
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
    "::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage:
        "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.35) 30%, rgba(255, 255, 255, 0.05) 55%, rgba(14, 14, 12, 0.07) 80%, rgba(255, 255, 255, 0.55) 100%)",
      maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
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
})
