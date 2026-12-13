import * as stylex from "@stylexjs/stylex"

import type { SparklineProps } from "../_contract"

/**
 * A trend the size of a word: the label and the latest figure, then one light blue line from the first
 * reading to the latest. The start is a hollow gray dot; now is a solid dot, blue when the trend is good and
 * red when it is not. The figure stays in ink either way.
 */
export function Sparkline({ values, label, current, upIsGood = true }: SparklineProps) {
  const pts = values.length > 1 ? values : [values[0] ?? 0, values[0] ?? 0]
  const lo = Math.min(...pts)
  const hi = Math.max(...pts)
  const y = (v: number) => 90 - ((v - lo) / (hi - lo || 1)) * 80
  const x = (i: number) => (i / (pts.length - 1)) * 100
  const first = pts[0]
  const last = pts[pts.length - 1]
  const good = last === first || last > first === upIsGood

  return (
    <div role="img" aria-label={`${label}: ${current}, trending ${last > first ? "up" : last < first ? "down" : "flat"}`} {...stylex.props(s.root)}>
      <span aria-hidden {...stylex.props(s.label)}>
        {label}
      </span>
      <span aria-hidden {...stylex.props(s.current)}>
        {current}
      </span>
      <span aria-hidden {...stylex.props(s.area)}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" {...stylex.props(s.svg)}>
          <polyline
            points={pts.map((v, i) => `${x(i).toFixed(2)},${y(v).toFixed(2)}`).join(" ")}
            fill="none"
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
            strokeLinecap="round"
            {...stylex.props(s.line)}
          />
        </svg>
        <span {...stylex.props(s.dot, s.dotThen)} style={{ insetInlineStart: "0%", top: `${y(first)}%` }} />
        <span {...stylex.props(s.dot, good ? s.dotGood : s.dotBad)} style={{ insetInlineStart: "100%", top: `${y(last)}%` }} />
      </span>
    </div>
  )
}

const s = stylex.create({
  root: {
    display: "grid",
    gridTemplateColumns: "auto minmax(56px, 1fr)",
    gridTemplateAreas: '"label label" "current area"',
    alignItems: "center",
    columnGap: 12,
    rowGap: 2,
    width: "100%",
    minWidth: 0,
    boxSizing: "border-box",
    paddingBlock: 10,
    paddingInline: 12,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  label: { gridArea: "label", fontSize: 13, color: "#4A4A50", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  current: { gridArea: "current", fontSize: 14, fontWeight: 600, color: "#1C1C1F", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  area: { gridArea: "area", position: "relative", display: "block", height: 16, marginInline: 4 },
  svg: { position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" },
  line: { stroke: "#7CC3F2", strokeWidth: 2 },
  dot: { position: "absolute", width: 8, height: 8, boxSizing: "border-box", borderRadius: "50%", marginTop: -4, marginInlineStart: -4 },
  dotThen: { backgroundColor: "#FFFFFF", borderWidth: 1.5, borderStyle: "solid", borderColor: "#7A7A82" },
  dotGood: { backgroundColor: "#1A8FDB" },
  dotBad: { backgroundColor: "#E3202E" },
})
