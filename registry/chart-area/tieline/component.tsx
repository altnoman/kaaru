"use client"

import { useId, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react"
import * as stylex from "@stylexjs/stylex"

import type { AreaChartProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"
/** Rows of lights in each column. */
const ROWS = 16
/** On desktop only a white wash coming in from the top left; the rest of the card is clear. */
const WASH = "linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(255, 255, 255, 0.32) 25%, rgba(255, 255, 255, 0) 55%)"
/** The glass sheen the card takes on the phone: a top highlight over a translucent white fill. */
const SHEEN =
  "linear-gradient(180deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 30%), linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.56) 55%, rgba(255, 255, 255, 0.66) 100%)"
const BLUR = "blur(24px) saturate(160%)"
/** The phone glass rim: a gradient hairline that catches light top left and dims bottom right. */
const RIM =
  "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.35) 30%, rgba(255, 255, 255, 0.05) 55%, rgba(14, 14, 12, 0.07) 80%, rgba(255, 255, 255, 0.55) 100%)"
/** Pink into orchid, top to bottom: the lit light. */
const LIT = "linear-gradient(180deg, #F48ACB 0%, #B98AF7 100%)"

const int = new Intl.NumberFormat("en-US")
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 })

/**
 * Volume as an LED matrix: one column of lights per bucket, lit from zero to its volume, the top light
 * orchid so the tops trace the trend, the peak labelled and the scrubbed bucket lit pink. A dot-matrix
 * readout over the chart gives the total and per-bucket average, or the scrubbed bucket and how it
 * compares. The matrix draws the first series; a second one is read in the data table.
 */
export function AreaChart({ title, subtitle, labels, series, unit = "", total }: AreaChartProps) {
  const headingId = useId()
  const lead = series[0]
  const vals = labels.map((_, k) => Math.max(0, Math.round(lead?.values[k] ?? 0)))
  const count = vals.length
  const fmtInt = (v: number) => `${int.format(Math.round(v))}${unit}`
  const fmtCompact = (v: number) => `${compact.format(v)}${unit}`

  // Hover, tap, drag and arrow-key scrubbing across the buckets.
  const [index, setIndex] = useState<number | null>(null)
  const scrubAt = (clientX: number, rect: DOMRect) => {
    const slot = rect.width / count
    setIndex(Math.max(0, Math.min(count - 1, Math.floor((clientX - rect.left) / slot))))
  }
  const onKeys = (e: ReactKeyboardEvent) => {
    if (e.key === "ArrowRight") setIndex((v) => Math.min(count - 1, (v ?? -1) + 1))
    if (e.key === "ArrowLeft") setIndex((v) => Math.max(0, (v ?? count) - 1))
  }
  const onLeave = (e: ReactPointerEvent) => {
    if (e.pointerType === "mouse") setIndex(null)
  }
  const i = index !== null && index < count ? index : null

  const sum = vals.reduce((x, y) => x + y, 0)
  const avg = count ? sum / count : 0
  const name = lead?.label ?? ""
  const first = labels[0]
  const last = labels[count - 1]

  const xs = (k: number) => ((k + 0.5) / count) * 1000
  // Columns are lit from zero; the peak bucket fills the column.
  const top = Math.max(1, ...vals)
  const peak = count ? vals.indexOf(Math.max(...vals)) : -1
  const ticks = count > 8 ? [0, Math.floor(count / 3), Math.floor((2 * count) / 3), count - 1] : vals.map((_, k) => k)

  const vsText = (v: number) => {
    const pct = avg ? Math.round(Math.abs(v / avg - 1) * 100) : 0
    return `${v >= avg ? "+" : "−"}${pct}%`
  }

  return (
    <section aria-labelledby={headingId} {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 id={headingId} {...stylex.props(s.title)}>
            {title}
          </h2>
          <p {...stylex.props(s.sub)}>{subtitle}</p>
        </div>
      </header>

      <div {...stylex.props(s.plot)}>
        <div {...stylex.props(s.readout)} aria-live="polite">
          <span {...stylex.props(s.reading)}>
            <span {...stylex.props(s.readLabel)}>
              <span aria-hidden {...stylex.props(s.live)} />
              {i === null ? (count ? `${name}, ${first}–${last}` : name) : `${name} · ${labels[i]}`}
            </span>
            <span {...stylex.props(s.readBig)}>{i === null ? (total ?? fmtCompact(sum)) : fmtInt(vals[i])}</span>
          </span>
          <span aria-hidden {...stylex.props(s.readRule)} />
          <span {...stylex.props(s.reading)}>
            <span {...stylex.props(s.readLabel)}>{i === null ? "Per bucket" : "Vs average"}</span>
            <span {...stylex.props(s.readSmall)}>{i === null ? fmtCompact(avg) : vsText(vals[i])}</span>
          </span>
        </div>

        <div
          role="img"
          tabIndex={0}
          aria-label={`${name} per bucket, ${first ?? ""} to ${last ?? ""}. Use the arrow keys to read each value.`}
          onPointerDown={(e) => count && scrubAt(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerMove={(e) => count && (e.pointerType === "mouse" || e.buttons) && scrubAt(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerLeave={onLeave}
          onKeyDown={onKeys}
          {...stylex.props(s.chart, s.focus)}
        >
          <div aria-hidden {...stylex.props(s.bars)}>
            {vals.map((v, k) => {
              const lit = Math.max(1, Math.round((v / top) * ROWS))
              return (
                <span key={k} {...stylex.props(s.col, i !== null && i !== k && s.colDim)}>
                  {Array.from({ length: ROWS }, (_, r) => (
                    <span key={r} {...stylex.props(s.led, r < lit && (i === k ? s.ledHot : r === lit - 1 ? s.ledCap : s.ledOn))} />
                  ))}
                </span>
              )
            })}
          </div>
          {i === null && peak >= 0 && (
            <span
              aria-hidden
              {...stylex.props(s.peak, s.headAt(xs(peak) / 10), s.peakTop((1 - Math.round((vals[peak] / top) * ROWS) / ROWS) * 100))}
            >
              Peak {fmtCompact(vals[peak])}
            </span>
          )}
        </div>
        <div aria-hidden {...stylex.props(s.ticks)}>
          {ticks.map((k) => (
            <span key={k} {...stylex.props(s.tick, s.tickAt(xs(k) / 10))}>
              {labels[k]}
            </span>
          ))}
        </div>
      </div>

      <table {...stylex.props(s.sr)}>
        <caption>{subtitle}</caption>
        <thead>
          <tr>
            <th scope="col" />
            {series.map((x) => (
              <th key={x.id} scope="col">
                {x.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {labels.map((l, k) => (
            <tr key={`${l}-${k}`}>
              <th scope="row">{l}</th>
              {series.map((x) => (
                <td key={x.id}>{fmtInt(x.values[k] ?? 0)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

const s = stylex.create({
  // Flat on desktop: only a white wash from the top left. On the phone it turns to glass, with the
  // sheen, the blur and the light-catching rim.
  card: {
    position: "relative",
    boxSizing: "border-box",
    minWidth: 0,
    height: "100%",
    display: "flex",
    flexDirection: "column",
    gap: 14,
    paddingBlock: 18,
    paddingInline: { default: 20, [PHONE]: 18 },
    borderRadius: 22,
    backgroundColor: "transparent",
    backgroundImage: { default: WASH, [PHONE]: SHEEN },
    backdropFilter: { default: "none", [PHONE]: BLUR },
    WebkitBackdropFilter: { default: "none", [PHONE]: BLUR },
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
    "::before": {
      content: '""',
      display: { default: "none", [PHONE]: "block" },
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage: RIM,
      maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
      maskClip: "content-box, border-box",
      maskComposite: "exclude",
      pointerEvents: "none",
    },
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minHeight: 38 },
  titles: { display: "grid", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.005em", color: "#0E0E0C" },
  sub: { margin: 0, fontSize: 13, color: "#6B6A64", lineHeight: 1.4 },
  focus: {
    outlineColor: "#A673EE",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },

  plot: { position: "relative", display: "flex", flexDirection: "column", gap: 8, flexGrow: 1 },
  readout: {
    position: "relative",
    zIndex: 2,
    boxSizing: "border-box",
    display: "flex",
    alignItems: "stretch",
    gap: 16,
    alignSelf: "flex-start",
    // Room for the peak tag above the tallest column, so the readout never sits on the lights.
    marginBottom: 26,
    paddingBlock: 10,
    paddingInline: 16,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.72)",
    pointerEvents: "none",
  },
  reading: { display: "grid", alignContent: "space-between", gap: 6 },
  readLabel: { display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "#6B6A64", whiteSpace: "nowrap" },
  // A small lit light: the series being read.
  live: { width: 7, height: 7, borderRadius: 2, backgroundImage: LIT },
  readBig: {
    fontFamily: '"Doto", ui-monospace, Menlo, monospace',
    fontWeight: 900,
    fontSize: 34,
    lineHeight: 1,
    letterSpacing: "-0.01em",
    color: "#0E0E0C",
    fontVariantNumeric: "tabular-nums",
  },
  readSmall: { fontFamily: '"Doto", ui-monospace, Menlo, monospace', fontWeight: 900, fontSize: 22, lineHeight: 1, color: "#3A3A35" },
  readRule: { width: 1, alignSelf: "stretch", backgroundImage: "repeating-linear-gradient(180deg, #C9C8C0 0 3px, transparent 3px 6px)" },

  chart: {
    position: "relative",
    height: { default: "auto", [PHONE]: 170 },
    minHeight: 140,
    flexGrow: 1,
    touchAction: "pan-y",
    cursor: "crosshair",
    borderRadius: 8,
  },
  bars: { position: "absolute", inset: 0, display: "flex", alignItems: "stretch" },
  col: {
    flexGrow: 1,
    flexBasis: 0,
    display: "flex",
    flexDirection: "column-reverse",
    alignItems: "center",
    gap: 3,
    paddingInline: 1,
    transitionProperty: "opacity",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
  },
  colDim: { opacity: 0.5 },
  led: { flexGrow: 1, width: "min(8px, 72%)", minHeight: 2, borderRadius: 2.5, backgroundColor: "rgba(201, 200, 192, 0.14)" },
  ledOn: { backgroundColor: "rgba(201, 200, 192, 0.75)" },
  // The top light of each column is orchid, so the tops trace the trend as a dotted line.
  ledCap: { backgroundColor: "#A673EE" },
  ledHot: { backgroundImage: LIT, backgroundAttachment: "scroll" },
  headAt: (x: number) => ({ left: `${x}%` }),
  peak: {
    position: "absolute",
    transform: "translate(-50%, calc(-100% - 6px))",
    paddingBlock: 2,
    paddingInline: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    fontSize: 11,
    color: "#0E0E0C",
    whiteSpace: "nowrap",
    pointerEvents: "none",
  },
  peakTop: (pct: number) => ({ top: `${pct}%` }),
  ticks: { position: "relative", height: 16 },
  tick: { position: "absolute", transform: "translateX(-50%)", fontSize: 12, color: "#6B6A64", whiteSpace: "nowrap" },
  tickAt: (x: number) => ({ left: `${Math.min(94, Math.max(6, x))}%` }),
  sr: { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap", borderCollapse: "collapse" },
})
