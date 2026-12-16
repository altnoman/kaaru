"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

import type { ListProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Codes that matter, on a white card: a segmented filter by group (the picked one a dark pill on a
 * faint tint), then rows that lead with what the code means, the code in mono and its group under it,
 * and the count with its change at the end, the change in words, not color. The card's corner
 * action is a text link with an arrow.
 */
export function List({ title, subtitle, items, action, onAction, onItemAction, footnote, groupsLabel }: ListProps) {
  const groups = Array.from(new Set(items.map((r) => r.group).filter((g): g is string => !!g)))
  const [tab, setTab] = useState("All")
  const rows = items.filter((r) => tab === "All" || r.group === tab)
  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          <p {...stylex.props(s.lede)}>{subtitle}</p>
        </div>
        {action && (
          <div {...stylex.props(s.tools)}>
            <button type="button" onClick={onAction} {...stylex.props(s.link)}>
              {action}
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} strokeWidth={1.6} aria-hidden />
            </button>
          </div>
        )}
      </header>
      {groups.length > 0 && (
        <div {...stylex.props(s.tabs)}>
          <div role="radiogroup" aria-label={groupsLabel ?? "Group"} {...stylex.props(g.track)}>
            {["All", ...groups].map((o) => {
              const on = o === tab
              return (
                <button key={o} type="button" role="radio" aria-checked={on} onClick={() => setTab(o)} {...stylex.props(g.item, on && g.on)}>
                  {o}
                </button>
              )
            })}
          </div>
        </div>
      )}
      <ul {...stylex.props(s.rows)}>
        {rows.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => onItemAction?.(r.id)} {...stylex.props(s.row)}>
              <span {...stylex.props(s.texts)}>
                <span {...stylex.props(s.meaning)}>{r.title}</span>
                <span {...stylex.props(s.product)}>
                  <span {...stylex.props(s.code)}>{r.meta}</span>
                  {r.group && ` · ${r.group}`}
                </span>
                {r.detail && <span {...stylex.props(s.product)}>{r.detail}</span>}
              </span>
              {(r.value || r.valueDetail) && (
                <span {...stylex.props(s.nums)}>
                  {r.value && <span {...stylex.props(s.count)}>{r.value}</span>}
                  {r.valueDetail && <span {...stylex.props(s.change)}>{r.valueDetail}</span>}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      {footnote && <p {...stylex.props(s.foot)}>{footnote}</p>}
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
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minWidth: 0 },
  titles: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.3, color: "#10161A", letterSpacing: "-0.005em" },
  lede: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#535C57" },
  tools: { display: "flex", alignItems: "center", gap: 6, flexShrink: 0 },
  link: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    minHeight: 32,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    fontFamily: "inherit",
    lineHeight: "inherit",
    fontSize: 13,
    fontWeight: 600,
    color: "#10161A",
    whiteSpace: "nowrap",
    textDecorationLine: { default: "none", ":hover": "underline" },
    textUnderlineOffset: 3,
  },
  tabs: { overflowX: "auto", scrollbarWidth: "none", marginInline: -4, paddingInline: 4 },
  rows: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" },
  row: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: { default: "transparent", ":hover": "#F1F4F1" },
    cursor: "pointer",
    width: "100%",
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    alignItems: "center",
    gap: 12,
    minHeight: 52,
    paddingBlock: 8,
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
  code: { fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace', fontSize: 12, fontWeight: 600, color: "#10161A" },
  texts: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  meaning: { fontSize: 14, fontWeight: 500, lineHeight: 1.35 },
  product: { fontSize: 12, color: "#535C57" },
  nums: { display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 },
  count: { fontSize: 15, fontWeight: 600, fontVariantNumeric: "tabular-nums" },
  change: { fontSize: 12, color: "#535C57", fontVariantNumeric: "tabular-nums" },
  foot: { margin: 0, fontSize: 13, color: "#535C57" },
})

/** The segmented filter: a faint ink tint over a 20px blur, the picked segment a dark pill. */
const g = stylex.create({
  track: {
    display: "inline-flex",
    alignItems: "center",
    gap: 2,
    padding: 3,
    borderRadius: 999,
    flexShrink: 0,
    maxWidth: "100%",
    backgroundColor: { default: "rgba(16,22,26,.05)", ":hover": "rgba(16,22,26,.09)" },
    backdropFilter: "blur(20px)",
    color: "#10161A",
  },
  item: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    cursor: "pointer",
    height: { default: 32, [PHONE]: 38 },
    paddingInline: 12,
    borderRadius: 999,
    fontFamily: "inherit",
    lineHeight: "inherit",
    fontSize: 13,
    fontWeight: 500,
    color: { default: "#535C57", ":hover": "#10161A" },
    whiteSpace: "nowrap",
    transition: "background-color 140ms, color 140ms, transform 140ms",
    transform: { default: null, ":active": "scale(.97)" },
    outline: { ":focus-visible": "2px solid #10161A" },
    outlineOffset: 2,
  },
  on: {
    backgroundColor: { default: "rgba(16,22,26,.86)", ":hover": "rgba(16,22,26,.76)" },
    backdropFilter: "blur(20px)",
    color: { default: "#FFFFFF", ":hover": "#FFFFFF" },
  },
})
