import * as stylex from "@stylexjs/stylex"

import type { LineChartProps } from "../_contract"

/*
 * One series against a line it should stay under, on a small fixed frame that scales with its card.
 * Text is placed by hand, so the SVG itself stays left-to-right.
 */

const W = 300
const H = 132
const PAD = { start: 34, end: 10, top: 12, bottom: 22 }

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 })

/**
 * The lead series in blue with a faint wash under it, between one soft gridline at the top and an axis
 * hairline at the floor. The threshold is a dashed ink line whose axis label is set in ink; where the series
 * crosses it, a dashed rule drops to the floor under a ringed dot and the crossing's label. A dot marks
 * "now" at the start or end of the series, and a chip beside the title says when it crosses.
 */
export function LineChart({ title, subtitle, labels, series, unit = "", threshold, crossing, anchor = "last", yDomain, badge }: LineChartProps) {
  const lead = series[0]?.values ?? []
  const n = lead.length
  const [LO, HI] = yDomain ?? tidy(threshold ? [...lead, threshold.value] : lead)
  const iw = W - PAD.start - PAD.end
  const ih = H - PAD.top - PAD.bottom
  const fx = (i: number) => PAD.start + (n > 1 ? (i / (n - 1)) * iw : 0)
  const fy = (v: number) => PAD.top + (1 - (Math.min(HI, Math.max(LO, v)) - LO) / (HI - LO || 1)) * ih
  const line = lead.map((v, i) => `${i ? "L" : "M"}${fx(i).toFixed(1)} ${fy(v).toFixed(1)}`).join(" ")
  const area = n ? `${line} L${fx(n - 1).toFixed(1)} ${fy(LO).toFixed(1)} L${fx(0).toFixed(1)} ${fy(LO).toFixed(1)} Z` : ""
  const yAt = PAD.start - 6
  const x0 = PAD.start
  const x1 = W - PAD.end
  const mid = Math.floor((n - 1) / 2)
  const cross = crossing && crossing.index >= 0 && crossing.index < n ? crossing.index : null
  const cx = cross != null ? fx(cross) : 0
  const cy = cross != null ? fy(lead[cross]) : 0
  // Keep the crossing label inside the frame.
  const labelAnchor = cross == null ? "middle" : cross > n * 0.6 ? "end" : cross < n * 0.25 ? "start" : "middle"
  const nowAt = anchor === "first" ? 0 : n - 1
  const fmt = (v: number) => `${compact.format(v)}${unit}`
  const aria = [
    `${title}. ${series[0]?.label ?? ""} from ${fmt(lead[0] ?? 0)} at ${labels[0] ?? ""} to ${fmt(lead[n - 1] ?? 0)} at ${labels[n - 1] ?? ""}`,
    threshold ? `Threshold ${threshold.label}` : "",
    cross != null && crossing ? `Crosses it at ${crossing.label}` : "",
  ]
    .filter(Boolean)
    .join(". ")

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.headText)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          <p {...stylex.props(s.subtitle)}>{subtitle}</p>
        </div>
        {badge ? (
          <div {...stylex.props(s.action)}>
            <span {...stylex.props(s.chip, badge.tone === "over" ? s.chipOver : badge.tone === "later" ? s.chipLater : s.chipSoon)}>{badge.text}</span>
          </div>
        ) : null}
      </header>
      <div {...stylex.props(s.body)}>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} {...stylex.props(s.svg)}>
          <line x1={x0} x2={x1} y1={fy(HI)} y2={fy(HI)} {...stylex.props(s.grid)} />
          <line x1={x0} x2={x1} y1={fy(LO)} y2={fy(LO)} {...stylex.props(s.axis)} />
          <text x={yAt} y={fy(HI)} dy="0.32em" textAnchor="end" {...stylex.props(s.tick)}>
            {fmt(HI)}
          </text>
          {threshold ? (
            <text x={yAt} y={fy(threshold.value)} dy="0.32em" textAnchor="end" {...stylex.props(s.tick, s.tickStrong)}>
              {threshold.label}
            </text>
          ) : null}
          <text x={yAt} y={fy(LO)} dy="0.32em" textAnchor="end" {...stylex.props(s.tick)}>
            {fmt(LO)}
          </text>

          {area ? <path d={area} {...stylex.props(s.area)} /> : null}
          {threshold ? <line x1={x0} x2={x1} y1={fy(threshold.value)} y2={fy(threshold.value)} {...stylex.props(s.tight)} /> : null}
          <path d={line} {...stylex.props(s.line)} />
          {n ? <circle cx={fx(nowAt)} cy={fy(lead[nowAt])} r={3} {...stylex.props(s.today)} /> : null}

          {cross != null ? (
            <>
              <line x1={cx} x2={cx} y1={fy(LO)} y2={cy} {...stylex.props(s.crossRule)} />
              <circle cx={cx} cy={cy} r={4} {...stylex.props(s.cross)} />
              {crossing?.label ? (
                <text x={cx} y={Math.max(PAD.top - 2, cy - 9)} textAnchor={labelAnchor} {...stylex.props(s.crossText)}>
                  {crossing.label}
                </text>
              ) : null}
            </>
          ) : null}

          {n
            ? [0, mid, n - 1].map((i, k) => (
                <text key={k} x={fx(i)} y={H - 6} textAnchor={k === 0 ? "start" : k === 2 ? "end" : "middle"} {...stylex.props(s.tick)}>
                  {labels[i]}
                </text>
              ))
            : null}
        </svg>
      </div>
    </section>
  )
}

/** Round the frame out to a tidy step so the end labels read cleanly. */
function tidy(values: number[]): [number, number] {
  const rawLo = Math.max(0, Math.min(...values) * 0.85)
  const rawHi = Math.max(...values) * 1.04 || 1
  const step = Math.pow(10, Math.floor(Math.log10(rawHi - rawLo || 1))) / 2
  return [Math.floor(rawLo / step) * step, Math.ceil(rawHi / step) * step]
}

const s = stylex.create({
  card: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    boxSizing: "border-box",
    minWidth: 0,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(42,51,66,0.075)",
    backgroundColor: "#FFFFFF",
    color: "#2A3342",
    fontFamily: "inherit",
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12, paddingTop: 18, paddingInline: 20 },
  headText: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flexGrow: 1, flexBasis: 0 },
  title: { margin: 0, fontSize: { default: 16, "@media (max-width: 767px)": 16.5 }, fontWeight: 500, color: "#2A3342", letterSpacing: "-0.005em", lineHeight: 1.3 },
  subtitle: { margin: 0, fontSize: 12.5, color: "#6E7480", lineHeight: 1.4 },
  action: { display: "flex", alignItems: "center", gap: 6, flexShrink: 0, maxWidth: "100%", minWidth: 0 },
  chip: {
    display: "inline-flex",
    alignItems: "center",
    alignSelf: "center",
    paddingBlock: 3,
    paddingInline: 8,
    borderRadius: 7,
    fontSize: 12,
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
    lineHeight: 1.35,
  },
  chipOver: {
    color: "#2A3342",
    fontWeight: 600,
    backgroundColor: "rgba(29,81,141,0.07)",
    backgroundImage: "repeating-linear-gradient(135deg, rgba(29,81,141,0.12) 0 1px, transparent 1px 6px)",
  },
  chipSoon: { color: "#2A3342", fontWeight: 500, backgroundColor: "#EAF2FE" },
  chipLater: { color: "#5E6673", backgroundColor: "#F4F4F5" },
  body: { padding: 20, paddingTop: 14, flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column" },
  svg: { width: "100%", height: "auto", display: "block", direction: "ltr", overflow: "visible" },
  grid: { stroke: "rgba(42,51,66,0.04)", strokeWidth: 1 },
  axis: { stroke: "rgba(42,51,66,0.075)", strokeWidth: 1 },
  tick: { fill: "#6E7480", fontSize: 10.5, fontFamily: "inherit", fontVariantNumeric: "tabular-nums" },
  tickStrong: { fill: "#2A3342", fontWeight: 500 },
  area: { fill: "#3284F6", opacity: 0.08 },
  tight: { stroke: "#2A3342", strokeWidth: 1, strokeDasharray: "4 3", opacity: 0.7 },
  line: { fill: "none", stroke: "#3284F6", strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" },
  today: { fill: "#3284F6" },
  crossRule: { stroke: "#3284F6", strokeWidth: 1, strokeDasharray: "2 2" },
  cross: { fill: "#3284F6", stroke: "#FFFFFF", strokeWidth: 1.5 },
  crossText: {
    fill: "#2A3342",
    fontSize: 11,
    fontWeight: 500,
    fontFamily: "inherit",
    paintOrder: "stroke",
    stroke: "#FFFFFF",
    strokeWidth: 3,
    strokeLinejoin: "round",
  },
})
