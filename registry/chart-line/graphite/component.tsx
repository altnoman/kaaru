"use client"

import { useEffect, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"

import type { LineChartProps } from "../_contract"

const H = 260
const PAD = { start: 40, top: 12, bottom: 28 }
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 })

/** A tidy step for four gridline gaps, so every label is a round number. */
function niceStep(v: number) {
  const m = Math.max(v, 0.25)
  const p = Math.pow(10, Math.floor(Math.log10(m)))
  for (const k of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (k * p >= m) return k * p
  return 10 * p
}

function useWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(640)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

/**
 * Lines on five quiet gridlines. The first series is the story: a thick red line ending in a dot, named in
 * bold ink at its end. The last one, when there are two or more, is the yardstick: a dashed ink line named in
 * gray. Anything between stays as light blue context. Labels sit at the line ends instead of in a legend.
 */
export function LineChart({ title, subtitle, labels, series, unit = "", insight }: LineChartProps) {
  const [wrap, W] = useWidth()
  const n = labels.length
  const top = niceStep(Math.max(1, ...series.flatMap((sr) => sr.values)) / 4) * 4
  // Room at the end for the line names, from the longest one.
  const longest = Math.max(0, ...series.map((sr) => sr.label.length))
  const padEnd = Math.min(W * 0.34, Math.max(48, longest * 6.6 + 14))
  const x0 = PAD.start
  const x1 = W - padEnd
  const x = (i: number) => x0 + (n > 1 ? (i / (n - 1)) * (x1 - x0) : 0)
  const y = (v: number) => PAD.top + (1 - Math.min(top, Math.max(0, v)) / top) * (H - PAD.top - PAD.bottom)
  const path = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ")
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * top)
  const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor((x1 - x0) / 48))))
  const xTicks = labels.map((l, i) => ({ l, i })).filter(({ i }) => i % every === 0 || i === n - 1)
  const fmt = (v: number) => `${compact.format(v)}${unit}`

  const roleOf = (k: number) => (k === 0 ? "focus" : k === series.length - 1 ? "yardstick" : "context")

  // End labels, nudged apart so close finishes never overlap.
  const ends = series
    .map((sr, k) => ({ k, y: y(sr.values[sr.values.length - 1] ?? 0) }))
    .sort((a, b) => a.y - b.y)
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 15) ends[i].y = ends[i - 1].y + 15
  const labelY = new Map(ends.map((e) => [e.k, e.y]))

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          <p {...stylex.props(s.subtitle)}>{subtitle}</p>
        </div>
        {insight ? <p {...stylex.props(s.insight)}>{insight}</p> : null}
      </header>
      <div ref={wrap} {...stylex.props(s.body)}>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          role="img"
          aria-label={`${title}. ${series.map((sr) => `${sr.label}: ${fmt(sr.values[sr.values.length - 1] ?? 0)} at ${labels[labels.length - 1] ?? ""}`).join("; ")}`}
          {...stylex.props(s.svg)}
        >
          {ticks.map((t) => (
            <g key={t}>
              <line x1={x0} x2={W - 4} y1={y(t)} y2={y(t)} {...stylex.props(s.grid)} />
              <text x={4} y={y(t) + 4} {...stylex.props(s.tick)}>
                {fmt(t)}
              </text>
            </g>
          ))}
          {xTicks.map(({ l, i }) => (
            <text key={i} x={x(i)} y={H - 8} textAnchor="middle" {...stylex.props(s.tick)}>
              {l}
            </text>
          ))}
          {series.map((sr, k) => ({ sr, k })).reverse().map(({ sr, k }) => {
            const role = roleOf(k)
            const li = sr.values.length - 1
            const last = sr.values[li] ?? 0
            return (
              <g key={sr.id}>
                <path d={path(sr.values)} {...stylex.props(s.line, role === "focus" && s.focus, role === "yardstick" && s.yardstick)} />
                {role !== "yardstick" ? (
                  <circle cx={x(li)} cy={y(last)} r={role === "focus" ? 4 : 3} {...stylex.props(s.dot, role === "focus" && s.dotFocus)} />
                ) : null}
                <text x={x(li) + 8} y={(labelY.get(k) ?? y(last)) + 4} {...stylex.props(s.label, role === "focus" && s.labelFocus)}>
                  {sr.label}
                </text>
              </g>
            )
          })}
        </svg>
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
  head: { display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", columnGap: 12, rowGap: 6, paddingTop: 16, paddingInline: 16, paddingBottom: 12 },
  titles: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 650, lineHeight: 1.3, color: "#1C1C1F" },
  subtitle: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#7A7A82" },
  insight: { margin: 0, fontSize: 13, fontWeight: 500, lineHeight: 1.4, color: "#4A4A50", fontVariantNumeric: "tabular-nums" },
  body: { minWidth: 0, paddingInline: 16, paddingBottom: 12 },
  svg: { display: "block", width: "100%", height: "auto", overflow: "visible" },
  grid: { stroke: "#E3E3E6", strokeWidth: 1 },
  tick: { fill: "#7A7A82", fontSize: 11, fontVariantNumeric: "tabular-nums" },
  line: { fill: "none", stroke: "#7CC3F2", strokeWidth: 1.5, strokeLinejoin: "round", strokeLinecap: "round" },
  focus: { stroke: "#E3202E", strokeWidth: 2.5 },
  yardstick: { stroke: "#1C1C1F", strokeWidth: 1.5, strokeDasharray: "5 4" },
  dot: { fill: "#7CC3F2" },
  dotFocus: { fill: "#E3202E" },
  label: { fill: "#7A7A82", fontSize: 12 },
  labelFocus: { fill: "#1C1C1F", fontWeight: 700 },
})
