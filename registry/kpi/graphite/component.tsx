import * as stylex from "@stylexjs/stylex"

import type { KpiProps } from "../_contract"

const PHONE = "@media (max-width: 767px)"
const pct = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 })

/**
 * One figure on a white tile with a single hairline: a gray label, the figure in a firm 28px, and a
 * short gray note on what it is measured against, stacked. The change is told in that note as words,
 * never in color.
 */
export function Kpi({ label, value, unit, delta, comparison }: KpiProps) {
  const change = `${delta > 0 ? "+" : delta < 0 ? "−" : ""}${pct.format(Math.abs(delta))}%`
  return (
    <div {...stylex.props(s.stat)}>
      <span {...stylex.props(s.statLabel)}>{label}</span>
      <span {...stylex.props(s.statValue)}>
        {value}
        {unit}
      </span>
      <span {...stylex.props(s.statNote)}>
        {change} {comparison}
      </span>
    </div>
  )
}

const s = stylex.create({
  stat: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    width: "100%",
    boxSizing: "border-box",
    minWidth: 0,
    paddingBlock: 14,
    paddingInline: { default: 16, [PHONE]: 12 },
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E3E3E6",
    backgroundColor: "#FFFFFF",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  statLabel: { fontSize: 14, color: "#7A7A82" },
  statValue: {
    fontSize: { default: 28, [PHONE]: 20 },
    fontWeight: 500,
    letterSpacing: "-0.02em",
    color: "#1C1C1F",
    fontVariantNumeric: "tabular-nums",
    lineHeight: 1.15,
  },
  statNote: { fontSize: 13, color: "#7A7A82" },
})
