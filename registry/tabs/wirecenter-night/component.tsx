"use client"

import * as stylex from "@stylexjs/stylex"

import type { TabsProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Wirecenter's segmented pill at night, on a translucent panel over the city photo: a faint white tint over a 20px blur, the picked segment a near-white pill with ink text.
 * Phones swap in each item's `short` label and grow the items to 38px. A count, when given, follows
 * the label in the same type.
 */
export function Tabs({ items, value, onChange, label, stretch = false }: TabsProps) {
  return (
    <div role="radiogroup" aria-label={label} {...stylex.props(s.track, stretch && s.stretch)}>
      {items.map((it) => {
        const on = it.id === value
        const count = it.count !== undefined ? <span {...stylex.props(s.count)}>{it.count.toLocaleString("en-US")}</span> : null
        return (
          <button
            key={it.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(it.id)}
            {...stylex.props(s.item, stretch && s.itemStretch, on && s.on)}
          >
            {it.short ? (
              <>
                <span {...stylex.props(s.long)}>{it.label}</span>
                <span aria-hidden {...stylex.props(s.short)}>
                  {it.short}
                </span>
              </>
            ) : (
              it.label
            )}
            {count}
          </button>
        )
      })}
    </div>
  )
}

const s = stylex.create({
  track: {
    display: "inline-flex",
    alignItems: "center",
    gap: 2,
    padding: 3,
    borderRadius: 999,
    flexShrink: 0,
    maxWidth: "100%",
    boxSizing: "border-box",
    backgroundColor: { default: "rgba(255,255,255,.08)", ":hover": "rgba(255,255,255,.14)" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
  },
  stretch: { display: "flex", width: "100%" },
  item: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: { default: "transparent", ":hover": "transparent" },
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    height: { default: 32, [PHONE]: 38 },
    paddingInline: 12,
    borderRadius: 999,
    fontFamily: "inherit",
    fontSize: 13,
    fontWeight: 500,
    color: { default: "#B7C0BB", ":hover": "#F3F5F6" },
    whiteSpace: "nowrap",
    transition: "background-color 140ms, color 140ms, transform 140ms",
    ":active": { transform: "scale(.97)" },
  },
  itemStretch: { flexGrow: 1, flexBasis: 0, paddingInline: 6 },
  // The picked segment: the near-white pill. Keeps its own colors on hover.
  on: {
    backgroundColor: { default: "rgba(243,245,246,.92)", ":hover": "rgba(255,255,255,.98)" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    color: { default: "#10161A", ":hover": "#10161A" },
  },
  count: { fontVariantNumeric: "tabular-nums", opacity: 0.72 },
  long: { display: { default: "inline", [PHONE]: "none" } },
  short: { display: { default: "none", [PHONE]: "inline" } },
})
