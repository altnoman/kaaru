import { useId } from "react"
import * as stylex from "@stylexjs/stylex"

import type { GaugeProps } from "../_contract"

const SIZE = 136
const STROKE = 10
const R = (SIZE - STROKE) / 2 - 2
const C = 2 * Math.PI * R
const int = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 })

/**
 * One score as a thin ring that fills clockwise from the top in blue, the figure in its middle. Where "good"
 * starts, a short ink notch crosses the ring; when the score falls short of it, the missing stretch of ring is
 * hatched in red, the same mark the rest of the look uses for a shortfall.
 */
export function Gauge({ title, subtitle, value, max, display, unit, goodAbove, caption }: GaugeProps) {
  const hatchId = useId().replace(/:/g, "")
  const share = (v: number) => Math.min(1, Math.max(0, v / (max || 1)))
  const now = share(value)
  const good = goodAbove !== undefined ? share(goodAbove) : null
  const short = good !== null && now < good
  // The notch: a short line across the ring at the "good" angle.
  const a = good !== null ? good * 2 * Math.PI - Math.PI / 2 : 0
  const c = SIZE / 2
  const nx = (r: number) => c + Math.cos(a) * r
  const ny = (r: number) => c + Math.sin(a) * r

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.subtitle)}>{subtitle}</p>
      </header>
      <div {...stylex.props(s.body)}>
        <div
          role="meter"
          aria-label={title}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={value}
          aria-valuetext={`${display}${unit ? ` ${unit}` : ""}`}
          {...stylex.props(s.ring)}
        >
          <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width={SIZE} height={SIZE} aria-hidden {...stylex.props(s.svg)}>
            <defs>
              <pattern id={hatchId} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <rect width="1.5" height="4" fill="#E3202E" />
              </pattern>
            </defs>
            <circle cx={c} cy={c} r={R} fill="none" strokeWidth={STROKE} {...stylex.props(s.track)} />
            {short ? (
              <circle
                cx={c}
                cy={c}
                r={R}
                fill="none"
                stroke={`url(#${hatchId})`}
                strokeWidth={STROKE}
                transform={`rotate(${now * 360 - 90} ${c} ${c})`}
                strokeDasharray={`${C * (good! - now)} ${C}`}
              />
            ) : null}
            {now > 0 ? (
              <circle
                cx={c}
                cy={c}
                r={R}
                fill="none"
                strokeWidth={STROKE}
                strokeLinecap="round"
                transform={`rotate(-90 ${c} ${c})`}
                strokeDasharray={`${C * now} ${C}`}
                {...stylex.props(s.arc)}
              />
            ) : null}
            {good !== null ? (
              <line x1={nx(R - STROKE / 2 - 4)} y1={ny(R - STROKE / 2 - 4)} x2={nx(R + STROKE / 2 + 4)} y2={ny(R + STROKE / 2 + 4)} strokeLinecap="round" {...stylex.props(s.notch)} />
            ) : null}
          </svg>
          <span {...stylex.props(s.center)}>
            <span {...stylex.props(s.value)}>{display}</span>
            {unit ? <span {...stylex.props(s.unit)}>{unit}</span> : null}
          </span>
        </div>
        <div {...stylex.props(s.side)}>
          {caption ? <p {...stylex.props(s.caption)}>{caption}</p> : null}
          <ul aria-hidden {...stylex.props(s.legend)}>
            <li {...stylex.props(s.key)}>
              <span {...stylex.props(s.swatch, s.swArc)} />
              {display}
              {unit ? ` ${unit}` : ""}
            </li>
            {goodAbove !== undefined ? (
              <li {...stylex.props(s.key)}>
                <span {...stylex.props(s.swNotch)} />
                {int.format(goodAbove)}
                {unit ? ` ${unit}` : ""}
              </li>
            ) : null}
            {short ? (
              <li {...stylex.props(s.key)}>
                <span {...stylex.props(s.swatch, s.swShort)} />−{int.format(goodAbove! - value)}
              </li>
            ) : null}
          </ul>
        </div>
      </div>
    </section>
  )
}

const s = stylex.create({
  card: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    boxSizing: "border-box",
    minWidth: 0,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E3E3E6",
    backgroundColor: "#FFFFFF",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  head: { display: "flex", flexDirection: "column", gap: 2, paddingTop: 16, paddingInline: 16, paddingBottom: 12 },
  title: { margin: 0, fontSize: 15, fontWeight: 650, lineHeight: 1.3, color: "#1C1C1F" },
  subtitle: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#7A7A82" },
  body: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 20, paddingTop: 4, paddingInline: 16, paddingBottom: 16 },
  ring: { position: "relative", width: SIZE, height: SIZE, flexShrink: 0, display: "grid", placeItems: "center" },
  svg: { position: "absolute", inset: 0, overflow: "visible" },
  track: { stroke: "#EAF5FD" },
  arc: { stroke: "#1A8FDB" },
  notch: { stroke: "#1C1C1F", strokeWidth: 2 },
  center: { position: "relative", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 },
  value: { fontSize: 28, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", color: "#1C1C1F" },
  unit: { fontSize: 12, color: "#7A7A82" },
  side: { display: "flex", flexDirection: "column", gap: 10, flex: "1 1 140px", minWidth: 0 },
  caption: { margin: 0, fontSize: 13, lineHeight: 1.45, color: "#4A4A50" },
  legend: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", columnGap: 12, rowGap: 4, fontSize: 11, color: "#7A7A82", fontVariantNumeric: "tabular-nums" },
  key: { display: "inline-flex", alignItems: "center", gap: 5, whiteSpace: "nowrap" },
  swatch: { width: 14, height: 6, borderRadius: 999 },
  swArc: { backgroundColor: "#1A8FDB" },
  swShort: { borderRadius: 0, backgroundImage: "repeating-linear-gradient(135deg, #E3202E 0 1.5px, transparent 1.5px 4px)" },
  swNotch: { width: 2, height: 12, borderRadius: 1, backgroundColor: "#1C1C1F" },
})
