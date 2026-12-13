import * as stylex from "@stylexjs/stylex"

import type { KpiProps } from "../_contract"

const MOBILE = "@media (max-width: 767px)"
const pct = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 })

/**
 * One headline figure on a white tile with a single hairline: the label and what it is measured against on
 * one line, the figure under it, and under that a full-width picture of the trend. The trend is drawn as one
 * line from the first reading to the latest, a hollow gray dot where it started and a solid dot for now: blue
 * when the change is good, red when it is not. The change itself is told in gray text, never in color.
 */
export function Kpi({ label, value, unit, delta, upIsGood = true, comparison, trend }: KpiProps) {
  const good = delta === 0 || delta > 0 === upIsGood
  const change = `${delta > 0 ? "+" : delta < 0 ? "−" : ""}${pct.format(Math.abs(delta))}%`
  const pts = trend && trend.length > 1 ? trend : null
  const lo = pts ? Math.min(...pts) : 0
  const hi = pts ? Math.max(...pts) : 1
  // A little headroom so the dots never touch the edges.
  const y = (v: number) => 90 - ((v - lo) / (hi - lo || 1)) * 80
  const x = (i: number) => (pts ? (i / (pts.length - 1)) * 100 : 0)

  return (
    <div {...stylex.props(s.tile)}>
      <div {...stylex.props(s.head)}>
        <span {...stylex.props(s.label)}>{label}</span>
        <span {...stylex.props(s.note)}>
          {change} {comparison}
        </span>
      </div>
      <span {...stylex.props(s.value)}>
        {value}
        {unit ? <span {...stylex.props(s.unit)}>{unit}</span> : null}
      </span>
      {pts ? (
        <span
          role="img"
          aria-label={`${label} trend, ${change} ${comparison}, ${good ? "better" : "worse"}`}
          {...stylex.props(s.visual)}
        >
          <span {...stylex.props(s.area)}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden {...stylex.props(s.svg)}>
              <polyline
                points={pts.map((v, i) => `${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(" ")}
                fill="none"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
                strokeLinecap="round"
                {...stylex.props(s.line)}
              />
            </svg>
            <span {...stylex.props(s.dot, s.dotThen)} style={{ insetInlineStart: "0%", top: `${y(pts[0])}%` }} />
            <span {...stylex.props(s.dot, good ? s.dotGood : s.dotBad)} style={{ insetInlineStart: "100%", top: `${y(pts[pts.length - 1])}%` }} />
          </span>
        </span>
      ) : null}
    </div>
  )
}

const s = stylex.create({
  tile: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    width: "100%",
    boxSizing: "border-box",
    minWidth: 0,
    paddingBlock: 12,
    paddingInline: { default: 16, [MOBILE]: 12 },
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E3E3E6",
    backgroundColor: "#FFFFFF",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  head: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    columnGap: 8,
    flexWrap: { default: "nowrap", [MOBILE]: "wrap" },
    minWidth: 0,
    lineHeight: 1.25,
  },
  label: { fontSize: 13, color: "#4A4A50", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  note: { fontSize: 12, color: "#7A7A82", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", flexShrink: 1, minWidth: 0, fontVariantNumeric: "tabular-nums" },
  value: {
    fontSize: { default: 28, [MOBILE]: 22 },
    fontWeight: 500,
    letterSpacing: "-0.02em",
    fontVariantNumeric: "tabular-nums",
    lineHeight: 1.1,
    color: "#1C1C1F",
  },
  unit: { marginInlineStart: 2, fontSize: "0.6em", fontWeight: 500, letterSpacing: 0, color: "#7A7A82" },
  visual: { display: "flex", alignItems: "center", height: 20, paddingInline: 4 },
  area: { position: "relative", flex: 1, height: 16 },
  svg: { position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" },
  line: { stroke: "#7CC3F2", strokeWidth: 2 },
  dot: { position: "absolute", width: 8, height: 8, boxSizing: "border-box", borderRadius: "50%", marginTop: -4, marginInlineStart: -4 },
  dotThen: { backgroundColor: "#FFFFFF", borderWidth: 1.5, borderStyle: "solid", borderColor: "#7A7A82" },
  dotGood: { backgroundColor: "#1A8FDB" },
  dotBad: { backgroundColor: "#E3202E" },
})
