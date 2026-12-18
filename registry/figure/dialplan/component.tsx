import * as stylex from "@stylexjs/stylex"

import type { FigureProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Dialplan's figure: a light 300-weight numeral, tight tracking and tabular digits, a tiny 11px unit set
 * up high in muted gray ("72 %"), a `prefix` at half size raised before the number ("$"), and an
 * optional muted caption under it. s 26, m 40, l 48, xl 56 (24, 40, 44, 48 on phones). One ink on every
 * surface, so `tone` changes nothing.
 */
export function Figure({ value, unit, size = "m", prefix, caption }: FigureProps) {
  return (
    <span {...stylex.props(s.wrap)}>
      <span {...stylex.props(s.fig, size === "s" && s.sm, size === "l" && s.lg, size === "xl" && s.xl)}>
        {prefix && <span {...stylex.props(s.prefix)}>{prefix}</span>}
        {value}
        {unit && <sup {...stylex.props(s.unit)}>{unit}</sup>}
      </span>
      {caption && <span {...stylex.props(s.caption)}>{caption}</span>}
    </span>
  )
}

const s = stylex.create({
  wrap: { display: "inline-grid", gap: 2, minWidth: 0 },
  fig: {
    fontWeight: 300,
    fontSize: 40,
    lineHeight: 1,
    letterSpacing: "-0.035em",
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
    color: "#232322",
  },
  sm: { fontSize: { default: 26, [PHONE]: 24 }, letterSpacing: "-0.025em" },
  lg: { fontSize: { default: 48, [PHONE]: 44 } },
  xl: { fontSize: { default: 56, [PHONE]: 48 }, letterSpacing: "-0.04em" },
  prefix: { fontSize: "0.5em", verticalAlign: "0.55em", marginRight: 2, letterSpacing: 0 },
  unit: { fontSize: 11, fontWeight: 400, verticalAlign: "top", position: "relative", top: "0.15em", marginLeft: 3, letterSpacing: 0, color: "#6B6B68" },
  caption: { fontSize: 12, color: "#6B6B68", lineHeight: 1.3 },
})
