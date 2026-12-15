"use client"

import * as stylex from "@stylexjs/stylex"

import type { TabsProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"

/**
 * Segmented pills on a light well: the picked option is a near-white pill. Toggle buttons in a
 * group (aria-pressed), as the view switch inside a card. When the options outgrow their space the
 * row scrolls sideways instead of shrinking. Counts are not drawn; they are read out with the label.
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
  track: {
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "center",
    gap: 2,
    padding: { default: 4, [PHONE]: 3 },
    borderRadius: 999,
    backgroundColor: "#F0EFEA",
    maxWidth: "100%",
    // Tieline scrolls the row sideways on phones; here it scrolls at any width once the options
    // outgrow their space, so long or many options never spill out of the track.
    overflowX: "auto",
    scrollbarWidth: "none",
    overscrollBehaviorX: "contain",
    color: "#0E0E0C",
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
  },
  opt: {
    flexShrink: 0,
    boxSizing: "border-box",
    height: { default: 34, [PHONE]: 44 },
    paddingInline: { default: 14, [PHONE]: 15 },
    borderRadius: 999,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: { default: "#6B6A64", ":hover": "#0E0E0C" },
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
    transitionProperty: "background-color, color",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
  },
  optOn: { backgroundColor: "#FCFCFA", color: "#0E0E0C" },
})
