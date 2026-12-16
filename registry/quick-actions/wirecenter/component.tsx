"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"

import type { QuickActionsProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * A row of round frosted buttons, each a 56px circle with its glyph over a short label: nine across
 * at 1440, five per row below it, and a sideways scrolling rail on the phone.
 */
export function QuickActions({ title, subtitle, actions, onAction }: QuickActionsProps) {
  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.lede)}>{subtitle}</p>
      </header>
      <ul {...stylex.props(s.row)}>
        {actions.map((a) => (
          <li key={a.id} {...stylex.props(s.li)}>
            <button type="button" onClick={() => onAction?.(a.id)} title={a.description} aria-haspopup="dialog" {...stylex.props(s.btn)}>
              <span {...stylex.props(s.circle)}>
                <HugeiconsIcon icon={a.icon} size={22} strokeWidth={1.6} aria-hidden />
              </span>
              <span {...stylex.props(s.label)}>{a.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

const s = stylex.create({
  card: {
    boxSizing: "border-box",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: 16,
    minWidth: 0,
    width: "100%",
    padding: { default: 20, [PHONE]: 18 },
    borderRadius: { default: 28, [PHONE]: 22 },
    overflow: "hidden",
    isolation: "isolate",
    backdropFilter: "blur(32px)",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E0E5E1",
    color: "#10161A",
  },
  head: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.3, color: "#10161A", letterSpacing: "-0.005em" },
  lede: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#535C57" },
  row: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: { default: "grid", [PHONE]: "flex" },
    gridTemplateColumns: { default: "repeat(9, minmax(0, 1fr))", "@media (max-width: 1439px)": "repeat(5, minmax(0, 1fr))" },
    rowGap: 14,
    gap: { default: 4, [PHONE]: 6 },
    overflowX: { default: "visible", [PHONE]: "auto" },
    scrollSnapType: { default: null, [PHONE]: "x proximity" },
    scrollbarWidth: "none",
    marginInline: { default: 0, [PHONE]: -18 },
    paddingInline: { default: 0, [PHONE]: 18 },
  },
  li: { flexShrink: 0, width: { default: "auto", [PHONE]: 76 }, scrollSnapAlign: "start", minWidth: 0 },
  btn: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    cursor: "pointer",
    width: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 8,
    paddingBlock: 4,
    paddingInline: 0,
    fontFamily: "inherit",
    lineHeight: "inherit",
    color: "#10161A",
    transform: { default: null, ":active": "scale(.96)" },
    transition: "transform 140ms",
    outline: { ":focus-visible": "2px solid #10161A" },
    outlineOffset: 2,
    borderRadius: 16,
  },
  circle: {
    width: 56,
    height: 56,
    borderRadius: 999,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: { default: "rgba(16,22,26,.05)", ":hover": "rgba(16,22,26,.09)" },
    backdropFilter: "blur(20px)",
    color: "#10161A",
    transition: "background-color 140ms",
  },
  label: { fontSize: { default: 12, [PHONE]: 11.5 }, fontWeight: 500, textAlign: "center", lineHeight: 1.25, maxWidth: "100%", textWrap: "balance" },
})
