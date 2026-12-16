"use client"

import { useId, useState, type KeyboardEvent as ReactKeyboardEvent } from "react"
import * as stylex from "@stylexjs/stylex"

import type { WaffleProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/** The sage ramp turned for a dark ground: the best part gets the brightest dots, the last an outline. */
const BAND = [
  { fill: "#D6ECE1", ring: false },
  { fill: "#9BCBB5", ring: false },
  { fill: "#6A9A86", ring: false },
  { fill: "#4C6E63", ring: false },
]
const RING = { fill: "transparent", ring: true }

const int = new Intl.NumberFormat("en-US")
const fmtInt = (n: number) => int.format(Math.round(n))

/**
 * A field of dots on a translucent white panel over a night photo: each dot an equal share, filled by
 * the part it belongs to. A strip under it gives each part's share, count and name; each cell is a
 * button. A segmented switch picks the cut: the first is drawn as bands, the others as one deep part
 * against the rest.
 */
export function Waffle({ title, subtitle, views, viewsLabel = "View", columns = 36, rows = 4, onPick }: WaffleProps) {
  const uid = useId()
  const [view, setView] = useState(views[0]?.id ?? "")
  const vi = Math.max(0, views.findIndex((v) => v.id === view))
  const parts = views[vi]?.parts ?? []
  const total = Math.max(1e-9, parts.reduce((a, p) => a + p.value, 0))
  const N = columns * rows
  const raw = parts.map((p) => (p.value / total) * N)
  const counts = raw.map((r) => Math.max(r > 0 ? 1 : 0, Math.floor(r)))
  let left = N - counts.reduce((a, b) => a + b, 0)
  raw
    .map((r, i) => [r - Math.floor(r), i] as const)
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => {
      if (left > 0) {
        counts[i]++
        left--
      }
    })
  while (left < 0) {
    const i = counts.indexOf(Math.max(...counts))
    counts[i]--
    left++
  }
  const style = (i: number) =>
    vi === 0 ? (i === parts.length - 1 && parts.length > 1 ? RING : BAND[Math.min(i, BAND.length - 1)]) : i === 0 ? BAND[0] : BAND[2]
  const dots = counts.flatMap((n, i) => Array.from({ length: n }, () => i))

  const onSegKey = (e: ReactKeyboardEvent, k: number) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0
    if (!d) return
    e.preventDefault()
    const next = views[(k + d + views.length) % views.length]
    setView(next.id)
    const group = e.currentTarget.parentElement
    requestAnimationFrame(() => group?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus())
  }

  return (
    <section aria-labelledby={`${uid}-h`} {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 id={`${uid}-h`} {...stylex.props(s.title)}>
            {title}
          </h2>
          <p {...stylex.props(s.lede)}>{subtitle}</p>
        </div>
      </header>
      {views.length > 1 && (
        <div role="radiogroup" aria-label={viewsLabel} {...stylex.props(g.track)}>
          {views.map((v, k) => {
            const on = k === vi
            return (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                onClick={() => setView(v.id)}
                onKeyDown={(e) => onSegKey(e, k)}
                {...stylex.props(g.item, on && g.itemOn)}
              >
                {v.label}
              </button>
            )
          })}
        </div>
      )}
      <div aria-hidden {...stylex.props(s.field, s.fieldCols(columns))}>
        {dots.map((pi, k) => {
          const b = style(pi)
          return <span key={k} {...stylex.props(s.dot, s.fill(b.fill), b.ring && s.ring)} />
        })}
      </div>
      <ul {...stylex.props(s.strip, s.cols(parts.length))}>
        {parts.map((p, i) => {
          const b = style(i)
          const pct = `${((p.value / total) * 100).toFixed(1)}%`
          return (
            <li key={p.label} {...stylex.props(s.li)}>
              <button
                type="button"
                title={p.note}
                aria-label={`${p.label}${p.note ? `, ${p.note}` : ""}: ${fmtInt(p.value)}, ${pct}`}
                onClick={() => onPick?.(views[vi].id, p.label)}
                {...stylex.props(s.cell)}
              >
                <span {...stylex.props(s.top)}>
                  <span aria-hidden {...stylex.props(s.key, s.fill(b.fill), b.ring && s.ring)} />
                  {pct}
                </span>
                <span {...stylex.props(s.val)}>{fmtInt(p.value)}</span>
                <span {...stylex.props(s.name)}>{p.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** The segmented switch at night: a faint white track, the picked segment a light pill with ink text. */
const g = stylex.create({
  track: {
    display: "flex",
    width: "100%",
    boxSizing: "border-box",
    alignItems: "center",
    gap: 2,
    padding: 3,
    borderRadius: 999,
    flexShrink: 0,
    maxWidth: "100%",
    backgroundColor: { default: "rgba(255,255,255,.08)", ":hover": "rgba(255,255,255,.14)" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    color: "#F3F5F6",
  },
  item: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    cursor: "pointer",
    flexGrow: 1,
    flexBasis: 0,
    minWidth: 0,
    height: { default: 32, [PHONE]: 38 },
    paddingInline: 6,
    borderRadius: 999,
    fontFamily: "inherit",
    fontSize: 13,
    fontWeight: 500,
    color: { default: "#B7C0BB", ":hover": "#F3F5F6" },
    whiteSpace: "nowrap",
    transition: "background-color 140ms, color 140ms, transform 140ms",
    ":active": { transform: "scale(.97)" },
  },
  itemOn: {
    backgroundColor: { default: "rgba(243,245,246,.92)", ":hover": "rgba(255,255,255,.98)" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    color: { default: "#10161A", ":hover": "#10161A" },
  },
})

const s = stylex.create({
  card: {
    position: "relative",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: 16,
    minWidth: 0,
    flexGrow: 1,
    padding: { default: 20, [PHONE]: 18 },
    borderRadius: { default: 28, [PHONE]: 22 },
    overflow: "hidden",
    isolation: "isolate",
    backdropFilter: "blur(32px)",
    WebkitBackdropFilter: "blur(32px)",
    backgroundColor: "rgba(255,255,255,.14)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.14)",
    color: "#F3F5F6",
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minWidth: 0 },
  titles: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.3, color: "#F3F5F6", letterSpacing: "-0.005em" },
  lede: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#B7C0BB" },
  field: { display: "grid", gap: 3 },
  fieldCols: (n: number) => ({ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }),
  dot: { aspectRatio: "1", borderRadius: 999, boxSizing: "border-box" },
  fill: (c: string) => ({ backgroundColor: c }),
  ring: { borderWidth: 1.5, borderStyle: "solid", borderColor: "#9BCBB5" },
  strip: { display: "grid", gap: 2, marginInline: -4, marginBlock: 0, padding: 0, listStyle: "none" },
  cols: (n: number) => ({ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }),
  li: { display: "flex", minWidth: 0 },
  cell: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,.07)" },
    cursor: "pointer",
    width: "100%",
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 2,
    paddingBlock: 6,
    paddingInline: 4,
    borderRadius: 10,
    textAlign: "left",
    fontFamily: "inherit",
    color: "#F3F5F6",
  },
  top: { display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, color: "#B7C0BB", fontVariantNumeric: "tabular-nums" },
  key: { width: 7, height: 7, borderRadius: 999, flexShrink: 0, boxSizing: "border-box" },
  val: { fontSize: 14, fontWeight: 600, fontVariantNumeric: "tabular-nums" },
  name: {
    fontSize: 11,
    letterSpacing: "-0.01em",
    color: "#B7C0BB",
    maxWidth: "100%",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
})
