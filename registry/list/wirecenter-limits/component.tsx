"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { InformationCircleIcon } from "@hugeicons/core-free-icons"

import type { ListItem, ListProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

function markFor(tone: ListItem["tone"]) {
  if (tone === "critical") return "stop" as const
  if (tone === "warning") return "watch" as const
  if (tone === "neutral") return "off" as const
  return "live" as const
}
const WORD = { live: "OK", watch: "Watch", stop: "At the limit", off: "Off" } as const

/**
 * Limits closest to the limit first, on a white card. Each row: a status dot (lime when fine, a lime
 * core in a sage ring to watch, filled deep sage at the limit, a gray outline when off), the name,
 * the reading, and a 4px meter of how much is used that turns deep sage when full. An info glyph
 * at the end says the row opens what happens at the limit.
 */
export function List({ title, subtitle, items, action, onAction, onItemAction, footnote }: ListProps) {
  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.lede)}>{subtitle}</p>
      </header>
      <ul {...stylex.props(s.rows)}>
        {items.map((it) => {
          const mark = markFor(it.tone)
          return (
            <li key={it.id}>
              <button type="button" onClick={() => onItemAction?.(it.id)} aria-haspopup="dialog" {...stylex.props(s.row)}>
                <span {...stylex.props(s.mark)}>
                  <span aria-hidden {...stylex.props(s.dot, s[mark])} />
                </span>
                <span {...stylex.props(s.texts)}>
                  <span {...stylex.props(s.label)}>
                    {it.title}
                    <span {...stylex.props(s.sr)}>, {WORD[mark]}</span>
                  </span>
                  <span {...stylex.props(s.value)}>{it.meta}</span>
                  {it.detail && <span {...stylex.props(s.value)}>{it.detail}</span>}
                  {it.progress !== undefined && (
                    <span aria-hidden {...stylex.props(s.meter)}>
                      <span {...stylex.props(s.meterFill, s.width(Math.max(0, it.progress)), it.progress >= 100 && s.meterFull)} />
                    </span>
                  )}
                </span>
                <span {...stylex.props(s.chev)}>
                  <HugeiconsIcon icon={InformationCircleIcon} size={16} strokeWidth={1.6} aria-hidden />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {(footnote || action) && (
        <p {...stylex.props(s.foot)}>
          {footnote}
          {footnote && action ? " " : ""}
          {action && (
            <button type="button" onClick={onAction} {...stylex.props(s.link)}>
              {action}
            </button>
          )}
        </p>
      )}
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
  rows: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" },
  row: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: { default: "transparent", ":hover": "#F1F4F1" },
    cursor: "pointer",
    width: "100%",
    display: "flex",
    alignItems: "flex-start",
    gap: 12,
    minHeight: 48,
    paddingBlock: 9,
    paddingInline: 8,
    marginInline: -8,
    borderRadius: 14,
    textAlign: "left",
    fontFamily: "inherit",
    lineHeight: "inherit",
    color: "#10161A",
    outline: { ":focus-visible": "2px solid #10161A" },
    outlineOffset: -2,
  },
  mark: { paddingTop: 4, display: "flex" },
  dot: { boxSizing: "border-box", display: "inline-block", width: 10, height: 10, borderRadius: 999, flexShrink: 0 },
  live: { backgroundColor: "#E3E65A" },
  watch: { backgroundColor: "#E3E65A", borderWidth: 2.5, borderStyle: "solid", borderColor: "#4E7E6B" },
  stop: { backgroundColor: "#2E544E" },
  off: { backgroundColor: "transparent", borderWidth: 1.5, borderStyle: "solid", borderColor: "#8A938D" },
  texts: { display: "flex", flexDirection: "column", gap: 3, minWidth: 0, flexGrow: 1 },
  label: { fontSize: 14, fontWeight: 600 },
  value: { fontSize: 13, color: "#535C57" },
  meter: { display: "block", height: 4, borderRadius: 999, backgroundColor: "#F1F4F1", marginTop: 4, overflow: "hidden" },
  meterFill: { display: "block", height: "100%", borderRadius: 999, backgroundColor: "#8FC9B0" },
  meterFull: { backgroundColor: "#2E544E" },
  width: (p: number) => ({ width: `${Math.min(100, p)}%` }),
  chev: { color: "#8A938D", paddingTop: 2, display: "flex" },
  foot: { margin: 0, fontSize: 13, color: "#535C57" },
  link: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    minHeight: 32,
    cursor: "pointer",
    fontFamily: "inherit",
    lineHeight: "inherit",
    fontSize: 13,
    fontWeight: 600,
    color: "#10161A",
    textDecorationLine: { default: "none", ":hover": "underline" },
    textUnderlineOffset: 3,
  },
  sr: { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)", whiteSpace: "nowrap" },
})
