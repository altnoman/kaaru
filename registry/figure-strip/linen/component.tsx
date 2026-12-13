import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDownRight01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

import type { FigureStripProps, StripFigure, StripSpark } from "../_contract"

const MOBILE = "@media (max-width: 767px)"
const W = 132
const H = 40
const num = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 })

/**
 * One line of evidence in a white card: white figure tiles (caption, a firm value with a faint unit, a quiet
 * note or a change with its arrow), a small fixed-size trend with a dashed target line and its caption,
 * and a hairline rule between groups. The strip wraps on narrow screens and drops the rules.
 */
export function FigureStrip({ title, subtitle, items, tray = false }: FigureStripProps) {
  return (
    <section {...stylex.props(s.card, tray && s.tray)}>
      {title ? (
        <header {...stylex.props(s.head)}>
          <div {...stylex.props(s.headText)}>
            <h2 {...stylex.props(s.title)}>{title}</h2>
            {subtitle ? <p {...stylex.props(s.subtitle)}>{subtitle}</p> : null}
          </div>
        </header>
      ) : null}
      <div {...stylex.props(s.body, !title && s.bodyBare)}>
        <div {...stylex.props(s.strip)}>
          {items.map((it, i) =>
            it.kind === "figure" ? (
              <Figure key={i} {...it} />
            ) : it.kind === "spark" ? (
              <div key={i} {...stylex.props(s.sparkBox)}>
                <Spark {...it} />
                {it.caption ? <span {...stylex.props(s.sparkCap)}>{it.caption}</span> : null}
              </div>
            ) : (
              <span key={i} aria-hidden {...stylex.props(s.rule)} />
            ),
          )}
        </div>
      </div>
    </section>
  )
}

function Figure({ label, value, unit, note, delta, attention = false }: StripFigure) {
  return (
    <div {...stylex.props(s.figure)}>
      <span {...stylex.props(s.label)}>{label}</span>
      <span {...stylex.props(s.figValue, attention && s.figAttention)}>
        {value}
        {unit ? <span {...stylex.props(s.figUnit)}>{unit}</span> : null}
      </span>
      {delta ? (
        <span {...stylex.props(s.figNote)}>
          <Delta {...delta} />
        </span>
      ) : note ? (
        <span {...stylex.props(s.figNote)}>{note}</span>
      ) : null}
    </div>
  )
}

function Delta({ value, label, good = "up" }: NonNullable<StripFigure["delta"]>) {
  const up = value > 0
  const flat = Math.abs(value) < 0.0005
  const tone = flat ? s.deltaFlat : up === (good === "up") ? s.deltaGood : s.deltaBad
  return (
    <span {...stylex.props(s.delta, tone)}>
      {!flat ? (
        <HugeiconsIcon icon={up ? ArrowUpRight01Icon : ArrowDownRight01Icon} size={12} strokeWidth={1.6} color="currentColor" aria-hidden />
      ) : null}
      {label}
    </span>
  )
}

function Spark({ values, target, caption, domain }: StripSpark) {
  const n = values.length
  const all = target !== undefined ? [...values, target] : values
  const lo = domain?.[0] ?? Math.min(...all)
  const hi = domain?.[1] ?? Math.max(...all)
  const x = (i: number) => 2 + (n > 1 ? (i * (W - 4)) / (n - 1) : (W - 4) / 2)
  const y = (v: number) => 3 + (1 - (Math.min(hi, Math.max(lo, v)) - lo) / (hi - lo || 1)) * (H - 6)
  const pts = values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")
  const last = values[n - 1] ?? 0
  const label = `${caption ?? "Trend"}: from ${num.format(values[0] ?? 0)} to ${num.format(last)}${target !== undefined ? `, target ${num.format(target)}` : ""}`
  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${W} ${H}`} width={W} height={H} {...stylex.props(s.spark)}>
      {target !== undefined ? <line x1={0} x2={W} y1={y(target)} y2={y(target)} strokeDasharray="3 3" {...stylex.props(s.target)} /> : null}
      <polyline points={pts} fill="none" {...stylex.props(s.line)} />
      {n > 0 ? <circle cx={x(n - 1)} cy={y(last)} r={3} {...stylex.props(s.dot)} /> : null}
    </svg>
  )
}

const s = stylex.create({
  card: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    boxSizing: "border-box",
    minWidth: 0,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(42,51,66,0.075)",
    borderRadius: 16,
    color: "#2A3342",
    fontFamily: "inherit",
  },
  // The same soft blue tray the queues use under their rows; the white tiles sit on it.
  tray: { backgroundColor: "#F5F7FA", borderColor: "transparent" },
  head: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
    paddingTop: 18,
    paddingInline: 20,
  },
  headText: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flexGrow: 1, flexBasis: 0 },
  title: { margin: 0, fontSize: { default: 16, [MOBILE]: 16.5 }, fontWeight: 500, color: "#2A3342", letterSpacing: "-0.005em", lineHeight: 1.3 },
  subtitle: { margin: 0, fontSize: 12.5, color: "#6E7480", lineHeight: 1.4 },
  body: { padding: 20, paddingTop: 14, flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column" },
  bodyBare: { paddingTop: 20 },
  strip: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    columnGap: { default: 28, [MOBILE]: 20 },
    rowGap: 14,
  },
  figure: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    minWidth: 0,
    paddingBlock: 14,
    paddingInline: 16,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(42,51,66,0.075)",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
  },
  label: { fontSize: 12.5, fontWeight: 500, color: "#5E6673", lineHeight: 1.3 },
  figValue: {
    display: "inline-flex",
    alignItems: "baseline",
    gap: 4,
    marginTop: 4,
    fontSize: { default: 28, [MOBILE]: 24 },
    fontWeight: 500,
    letterSpacing: "-0.025em",
    lineHeight: 1.1,
    fontVariantNumeric: "tabular-nums",
    color: "#2A3342",
  },
  // Text never takes an accent color: attention is carried by the note and the trend, the value stays ink.
  figAttention: { color: "#2A3342" },
  figUnit: { fontSize: 13, fontWeight: 400, color: "#6E7480", letterSpacing: 0 },
  figNote: { fontSize: 12, color: "#6E7480", lineHeight: 1.4 },
  delta: { display: "inline-flex", alignItems: "center", gap: 3, fontSize: 12, fontWeight: 500, minWidth: 0 },
  deltaGood: { color: "#2A3342" },
  deltaBad: { color: "#2A3342" },
  deltaFlat: { color: "#5E6673" },
  sparkBox: { display: "flex", flexDirection: "column", gap: 4 },
  sparkCap: { fontSize: 11.5, color: "#6E7480" },
  spark: { display: "block", overflow: "visible", flexShrink: 0 },
  target: { stroke: "#6E7480", strokeWidth: 1 },
  line: { stroke: "#3284F6", strokeWidth: 1.6, strokeLinejoin: "round", strokeLinecap: "round" },
  dot: { fill: "#3284F6" },
  rule: { width: 1, alignSelf: "stretch", backgroundColor: "rgba(42,51,66,0.04)", display: { default: "block", [MOBILE]: "none" } },
})
