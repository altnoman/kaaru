"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import type { KpiBandProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/** Splits a formatted figure into a small leading currency sign, the light number and a tiny "%". */
function split(text: string) {
  const prefix = /^[^\d\s+−-]/.test(text) ? text[0] : undefined
  const rest = prefix ? text.slice(1) : text
  return rest.endsWith("%") ? { prefix, value: rest.slice(0, -1), unit: "%" } : { prefix, value: rest, unit: undefined }
}

/**
 * Dialplan's "at a glance" card: a frosted white card with a gray segmented range switch in the corner
 * (the picked range lifted to white), over a grid of soft white tiles. Each tile has a gray label, a
 * light numeral with a small "$" or "%", and the change with an arrow; a change in the bad direction
 * is set lighter with a dotted underline instead of a color. On the phone the switch fills the width
 * under the title and the tiles scroll sideways.
 */
export function KpiBand({ title, subtitle, items, ranges, range, onRangeChange, rangesLabel = "Date range" }: KpiBandProps) {
  const [own, setOwn] = useState(ranges?.[0]?.id ?? "")
  const picked = range ?? own
  const pick = (id: string) => {
    setOwn(id)
    onRangeChange?.(id)
  }
  const switcher = (fill: boolean) =>
    ranges && ranges.length > 0 ? (
      <div role="radiogroup" aria-label={rangesLabel} {...stylex.props(s.pills, fill && s.pillsFill)}>
        {ranges.map((r) => (
          <button
            key={r.id}
            type="button"
            role="radio"
            aria-checked={r.id === picked}
            onClick={() => pick(r.id)}
            {...stylex.props(s.pill, fill && s.pillFill, r.id === picked && s.pillOn)}
          >
            {fill ? (r.short ?? r.label) : r.label}
          </button>
        ))}
      </div>
    ) : null

  return (
    <section aria-label={title} {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          <p {...stylex.props(s.subtitle)}>{subtitle}</p>
        </div>
        {ranges && ranges.length > 0 && <div {...stylex.props(s.rangeDesk)}>{switcher(false)}</div>}
      </header>
      {ranges && ranges.length > 0 && <div {...stylex.props(s.rangePhone)}>{switcher(true)}</div>}

      <ul {...stylex.props(s.kpis)}>
        {items.map((it) => {
          const d = it.delta
          const good = d === 0 ? null : (d > 0) === (it.upIsGood ?? true)
          const f = split(it.value)
          return (
            <li key={it.id} {...stylex.props(s.kpi)} title={it.note}>
              <span {...stylex.props(s.kpiLabel)}>{it.label}</span>
              <span {...stylex.props(s.fig)}>
                {f.prefix && <span {...stylex.props(s.prefix)}>{f.prefix}</span>}
                {f.value}
                {f.unit && <sup {...stylex.props(s.unit)}>{f.unit}</sup>}
              </span>
              <span {...stylex.props(s.delta)}>
                <span {...stylex.props(s.deltaFig, good === false && s.deltaBad)}>
                  {d > 0 ? "↑" : d < 0 ? "↓" : "·"} {Math.abs(d).toFixed(1)}%
                </span>
                <span {...stylex.props(s.deltaCap)}>{it.comparison}</span>
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

const s = stylex.create({
  card: {
    position: "relative",
    boxSizing: "border-box",
    minWidth: 0,
    padding: { default: 20, [PHONE]: 16 },
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.62)",
    backdropFilter: "blur(24px) saturate(1.2)",
    WebkitBackdropFilter: "blur(24px) saturate(1.2)",
    display: "flex",
    flexDirection: "column",
    gap: { default: 16, [PHONE]: 14 },
    color: "#232322",
    overflow: { default: "visible", [PHONE]: "hidden" },
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minWidth: 0 },
  titles: { display: "grid", gap: 3, minWidth: 0 },
  title: { margin: 0, fontSize: { default: 16, [PHONE]: 18 }, fontWeight: { default: 400, [PHONE]: 500 }, lineHeight: 1.25, letterSpacing: "-0.005em" },
  subtitle: { margin: 0, fontSize: { default: 12, [PHONE]: 13 }, color: "#6B6B68", lineHeight: 1.4 },
  rangeDesk: { display: { default: "flex", [PHONE]: "none" }, flexShrink: 0 },
  rangePhone: { display: { default: "none", [PHONE]: "block" } },

  pills: { display: "flex", gap: 2, flexWrap: "nowrap", minWidth: 0, padding: 3, borderRadius: 999, backgroundColor: "#ECECEB" },
  pillsFill: { width: "100%", boxSizing: "border-box" },
  pill: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    whiteSpace: "nowrap",
    height: { default: 34, [PHONE]: 44 },
    paddingInline: 16,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,0.82)" },
    color: "#6B6B68",
    fontFamily: "inherit",
    fontSize: 14,
    transitionProperty: "background-color, color, transform",
    transitionDuration: "140ms",
    transform: { default: null, ":active": "scale(0.97)" },
  },
  pillFill: { flex: "1 1 0", minWidth: 0, height: { default: 32, [PHONE]: 40 }, paddingInline: 8 },
  pillOn: { backgroundColor: { default: "#FFFFFF", ":hover": "#FFFFFF" }, color: "#232322", fontWeight: 500 },

  kpis: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    marginInline: { default: 0, [PHONE]: -16 },
    paddingInline: { default: 0, [PHONE]: 16 },
    display: { default: "grid", [PHONE]: "flex" },
    gridTemplateColumns: { default: "repeat(6, minmax(0, 1fr))", "@media (max-width: 1680px)": "repeat(3, minmax(0, 1fr))" },
    gap: 8,
    overflowX: { default: "visible", [PHONE]: "auto" },
    scrollSnapType: { default: null, [PHONE]: "x mandatory" },
    overscrollBehaviorX: "contain",
    scrollPaddingInline: 16,
    scrollbarWidth: "none",
  },
  kpi: {
    display: "grid",
    gap: 8,
    alignContent: "start",
    padding: 14,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.82)",
    minWidth: 0,
    flex: { default: null, [PHONE]: "0 0 158px" },
    scrollSnapAlign: { default: null, [PHONE]: "start" },
  },
  kpiLabel: { fontSize: 12, color: "#6B6B68", whiteSpace: "nowrap" },
  fig: {
    fontWeight: 300,
    fontSize: { default: 26, [PHONE]: 24 },
    lineHeight: 1,
    letterSpacing: "-0.025em",
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
    color: "#232322",
  },
  prefix: { fontSize: "0.5em", verticalAlign: "0.55em", marginRight: 2, letterSpacing: 0 },
  unit: { fontSize: 11, fontWeight: 400, verticalAlign: "top", position: "relative", top: "0.15em", marginLeft: 3, letterSpacing: 0, color: "#6B6B68" },
  delta: { display: "flex", alignItems: "baseline", gap: 6, fontSize: 12, whiteSpace: "nowrap" },
  deltaFig: { fontVariantNumeric: "tabular-nums", fontWeight: 500 },
  deltaBad: {
    fontWeight: 400,
    textDecorationLine: "underline",
    textDecorationStyle: "dotted",
    textUnderlineOffset: "3px",
    textDecorationColor: "#A6A6A2",
  },
  deltaCap: { color: "#6B6B68" },
})
