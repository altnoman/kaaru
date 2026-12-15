"use client"

import { useId, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react"
import * as stylex from "@stylexjs/stylex"

import type { SeriesExplorerProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"
/** Rows of lights in each column. */
const ROWS = 16
/** The glass sheen the card takes on the phone: a top highlight over a translucent white fill. */
const SHEEN =
  "linear-gradient(180deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 30%), linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.56) 55%, rgba(255, 255, 255, 0.66) 100%)"
/** On desktop only a white wash coming in from the top left; the rest of the card is clear. */
const WASH = "linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(255, 255, 255, 0.32) 25%, rgba(255, 255, 255, 0) 55%)"
const BLUR = "blur(24px) saturate(160%)"
/** The phone glass rim: a gradient hairline that catches light top left and dims bottom right. */
const RIM =
  "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.35) 30%, rgba(255, 255, 255, 0.05) 55%, rgba(14, 14, 12, 0.07) 80%, rgba(255, 255, 255, 0.55) 100%)"
/** Pink into orchid, top to bottom: the lit light. */
const LIT = "linear-gradient(180deg, #F48ACB 0%, #B98AF7 100%)"

const int = new Intl.NumberFormat("en-US")
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 })
const fmtInt = (n: number) => int.format(Math.round(n))
const fmtCompact = (n: number) => compact.format(n)

/**
 * Volume as an LED matrix: one column of lights per bucket, lit from zero to its volume, the top
 * light orchid so the tops trace the trend, the peak labelled and the scrubbed bucket lit pink. A dot
 * readout over the chart gives the window total and per-bucket average, or the scrubbed bucket and how
 * it compares. Below, a waveform trim bar with two knobs picks the window.
 */
export function SeriesExplorer({
  title,
  subtitle,
  rangeLabel,
  series,
  points,
  value,
  onChange,
  tabsLabel = "Series",
  labels,
}: SeriesExplorerProps) {
  const headingId = useId()
  const perBucket = labels?.perBucket ?? "Per bucket"
  const vsAverage = labels?.vsAverage ?? "Vs average"
  const peakWord = labels?.peak ?? "Peak"
  const windowStart = labels?.windowStart ?? "Window start"
  const windowEnd = labels?.windowEnd ?? "Window end"
  const keysHint = labels?.keysHint ?? "Use the arrow keys to read each value."

  // The shown series: the caller's, or the component's own pick, starting with the first.
  const [own, setOwn] = useState(series[0]?.id)
  const current = value ?? own
  const api = Math.max(0, series.findIndex((x) => x.id === current))
  const pick = (id: string) => {
    if (value === undefined) setOwn(id)
    onChange?.(id)
  }

  const n = points.length
  // The window resets to every bucket when the period changes (count, first or last label), not
  // when the series or the values change.
  const period = `${n}|${points[0]?.label ?? ""}|${points[n - 1]?.label ?? ""}`
  const [win, setWin] = useState<[number, number]>([0, Math.max(0, n - 1)])
  const [winPeriod, setWinPeriod] = useState(period)
  if (winPeriod !== period) {
    setWinPeriod(period)
    setWin([0, Math.max(0, n - 1)])
  }
  const [a, b] = [Math.min(win[0], n - 1), Math.min(win[1], n - 1)]
  const shown = points.slice(a, b + 1)
  const vals = shown.map((p) => Math.round(p.values[api] ?? 0))
  const all = points.map((p) => Math.round(p.values[api] ?? 0))

  // Hover, tap, drag and arrow-key scrubbing across the buckets in the window.
  const [index, setIndex] = useState<number | null>(null)
  const count = vals.length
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
  const i = index !== null && index < vals.length ? index : null

  const total = vals.reduce((x, y) => x + y, 0)
  const avg = vals.length ? total / vals.length : 0
  const unit = series[api]?.label ?? ""
  const first = shown[0]?.label
  const last = shown[shown.length - 1]?.label

  const xs = (k: number) => ((k + 0.5) / vals.length) * 1000
  // Columns are lit from zero; the peak bucket fills the column.
  const top = Math.max(1, ...vals)
  const peak = vals.length ? vals.indexOf(Math.max(...vals)) : -1
  const ticks = vals.length > 8 ? [0, Math.floor(vals.length / 3), Math.floor((2 * vals.length) / 3), vals.length - 1] : vals.map((_, k) => k)
  const allMax = Math.max(1, ...all)

  const windowText = shown.length ? `${unit}, ${first}–${last}` : unit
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
          <p {...stylex.props(s.sub)}>{rangeLabel ? `${subtitle} · ${rangeLabel}` : subtitle}</p>
        </div>
      </header>

      <div {...stylex.props(s.phoneTabs)}>
        <div role="group" aria-label={tabsLabel} {...stylex.props(s.track)}>
          {series.map((x, k) => {
            const on = k === api
            return (
              <button key={x.id} type="button" aria-pressed={on} onClick={() => pick(x.id)} {...stylex.props(s.opt, s.focus, on && s.optOn)}>
                {x.tab ?? x.label}
              </button>
            )
          })}
        </div>
      </div>

      <div {...stylex.props(s.plot)}>
        {/* A display readout, in the chart's own dot face: the total (or the scrubbed bucket) and a
            second reading that puts it in context, the average per bucket or how that bucket compares. */}
        <div {...stylex.props(s.readout)} aria-live="polite">
          <span {...stylex.props(s.reading)}>
            <span {...stylex.props(s.readLabel)}>
              <span aria-hidden {...stylex.props(s.live)} />
              {i === null ? windowText : `${unit} · ${shown[i]?.label}`}
            </span>
            <span {...stylex.props(s.readBig)}>{i === null ? fmtCompact(total) : fmtInt(vals[i])}</span>
          </span>
          <span aria-hidden {...stylex.props(s.readRule)} />
          <span {...stylex.props(s.reading)}>
            <span {...stylex.props(s.readLabel)}>{i === null ? perBucket : vsAverage}</span>
            <span {...stylex.props(s.readSmall)}>{i === null ? fmtCompact(avg) : vsText(vals[i])}</span>
          </span>
        </div>

        <div
          role="img"
          tabIndex={0}
          aria-label={`${unit} ${perBucket.toLowerCase()}, ${first ?? ""} to ${last ?? ""}. ${keysHint}`}
          onPointerDown={(e) => count && scrubAt(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerMove={(e) => count && (e.pointerType === "mouse" || e.buttons) && scrubAt(e.clientX, e.currentTarget.getBoundingClientRect())}
          onPointerLeave={onLeave}
          onKeyDown={onKeys}
          {...stylex.props(s.chart, s.focus)}
        >
          {/* An LED matrix, in the same dot language as the figures: one column per bucket, lit to its volume. */}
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
              {peakWord} {fmtCompact(vals[peak])}
            </span>
          )}
        </div>
        <div aria-hidden {...stylex.props(s.ticks)}>
          {ticks.map((k) => (
            <span key={k} {...stylex.props(s.tick, s.tickAt(xs(k) / 10))}>
              {shown[k]?.label}
            </span>
          ))}
        </div>

        {n > 2 && (
          <div {...stylex.props(s.brush)}>
            {/* A trim bar, as in an audio editor: one hairline tick per bucket, the kept stretch drawn as
                a colored track between two knobs. Ticks and knobs share the slider's own geometry. */}
            <div aria-hidden {...stylex.props(s.ticksRow)}>
              {/* Each bucket's tick, with two finer ticks between buckets easing from one height to the
                  next, so the bar reads as a dense waveform rather than a sparse ruler. */}
              {all.flatMap((v, k) => {
                const day = <span key={k} {...stylex.props(s.tickMark, s.h((v / allMax) * 100), k >= a && k <= b && s.tickIn)} />
                if (k === n - 1) return [day]
                const next = all[k + 1]
                const inside = k >= a && k + 1 <= b
                return [
                  day,
                  ...[1, 2].map((t) => (
                    <span key={`${k}-${t}`} {...stylex.props(s.tickFine, s.h(((v + ((next - v) * t) / 3) / allMax) * 82), inside && s.tickFineIn)} />
                  )),
                ]
              })}
            </div>
            <span aria-hidden {...stylex.props(s.brushTrack)} />
            <span aria-hidden {...stylex.props(s.kept, s.keptAt(a / (n - 1), b / (n - 1)))} />
            <span aria-hidden {...stylex.props(s.knob, s.knobAt(a / (n - 1)))} />
            <span aria-hidden {...stylex.props(s.knob, s.knobAt(b / (n - 1)))} />
            <input
              type="range"
              aria-label={windowStart}
              min={0}
              max={n - 1}
              value={a}
              onChange={(e) => setWin([Math.min(Number(e.target.value), b - 1), b])}
              {...stylex.props(s.range)}
            />
            <input
              type="range"
              aria-label={windowEnd}
              min={0}
              max={n - 1}
              value={b}
              onChange={(e) => setWin([a, Math.max(Number(e.target.value), a + 1)])}
              {...stylex.props(s.range)}
            />
          </div>
        )}
      </div>

      <table {...stylex.props(s.sr)}>
        <caption>{rangeLabel ? `${unit}, ${rangeLabel}` : unit}</caption>
        <tbody>
          {shown.map((p, k) => (
            <tr key={`${p.label}-${k}`}>
              <th scope="row">{p.label}</th>
              <td>{fmtInt(vals[k])}</td>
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

  // Segmented pills: a light track, the picked series as a near-white pill. The row scrolls sideways
  // when the tabs outgrow it.
  phoneTabs: { display: "block", marginTop: -4, minWidth: 0 },
  track: {
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "center",
    gap: 2,
    padding: { default: 4, [PHONE]: 3 },
    borderRadius: 999,
    backgroundColor: "#F0EFEA",
    maxWidth: "100%",
    overflowX: "auto",
    scrollbarWidth: "none",
    overscrollBehaviorX: "contain",
  },
  opt: {
    flexShrink: 0,
    boxSizing: "border-box",
    height: { default: 34, [PHONE]: 44 },
    margin: 0,
    paddingBlock: 1,
    paddingInline: { default: 14, [PHONE]: 15 },
    borderRadius: 999,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: { default: "#6B6A64", ":hover": "#0E0E0C" },
    fontFamily: "inherit",
    fontWeight: "inherit",
    lineHeight: "inherit",
    fontSize: 13,
    whiteSpace: "nowrap",
    cursor: "pointer",
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
    transitionProperty: "background-color, color",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
  },
  optOn: { backgroundColor: "#FCFCFA", color: "#0E0E0C" },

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
  h: (pct: number) => ({ height: `${Math.max(3, pct)}%` }),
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

  brush: { position: "relative", height: { default: 40, [PHONE]: 48 }, marginTop: 6 },
  // Ticks sit on the same 8px-inset line the slider thumbs travel, so each knob lands on its bucket.
  ticksRow: {
    position: "absolute",
    left: 8,
    right: 8,
    top: 2,
    bottom: 16,
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  tickMark: {
    width: 2,
    borderRadius: 1,
    backgroundColor: "#E2E1DA",
    transitionProperty: "background-color",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
  },
  tickIn: { backgroundColor: "#8C8B84" },
  tickFine: { width: 1, borderRadius: 1, backgroundColor: "#E2E1DA" },
  tickFineIn: { backgroundColor: "#C9C8C0" },
  brushTrack: { position: "absolute", left: 8, right: 8, bottom: 6, height: 2, borderRadius: 2, backgroundColor: "#E2E1DA" },
  kept: {
    position: "absolute",
    bottom: 5,
    height: 4,
    borderRadius: 2,
    backgroundImage: "linear-gradient(90deg, #F48ACB 0%, #B98AF7 100%)",
  },
  keptAt: (from: number, to: number) => ({ left: `calc(8px + ${from} * (100% - 16px))`, width: `calc(${to - from} * (100% - 16px))` }),
  knob: {
    position: "absolute",
    boxSizing: "border-box",
    bottom: 0,
    width: 14,
    height: 14,
    marginLeft: -7,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#C9C8C0",
    backgroundImage: "radial-gradient(circle, #A673EE 0 2.5px, transparent 3px)",
    pointerEvents: "none",
  },
  knobAt: (x: number) => ({ left: `calc(8px + ${x} * (100% - 16px))` }),
  // Two native sliders over the bar: only their thumbs take the pointer, and the focused thumb shows the ring.
  range: {
    position: "absolute",
    inset: 0,
    boxSizing: "border-box",
    width: "100%",
    height: "100%",
    margin: 0,
    padding: 0,
    appearance: "none",
    backgroundColor: "transparent",
    pointerEvents: "none",
    outlineStyle: "none",
    "::-webkit-slider-thumb": {
      appearance: "none",
      pointerEvents: "auto",
      width: 16,
      height: 40,
      borderRadius: 999,
      backgroundColor: "transparent",
      borderWidth: 0,
      cursor: "ew-resize",
      outlineColor: "#A673EE",
      outlineOffset: 2,
      outlineWidth: 2,
      outlineStyle: { default: "none", ":focus-visible": "solid" },
    },
    "::-moz-range-thumb": {
      pointerEvents: "auto",
      width: 16,
      height: 40,
      borderRadius: 999,
      backgroundColor: "transparent",
      borderWidth: 0,
      cursor: "ew-resize",
    },
    "::-webkit-slider-runnable-track": { backgroundColor: "transparent", height: "100%" },
  },
  sr: { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap", borderCollapse: "collapse" },
})
