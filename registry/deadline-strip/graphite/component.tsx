"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import type { DeadlineItem, DeadlineStripProps } from "../_contract"

type Zone = "overdue" | "soon" | "later"

/** Shares of the line, in percent, for the overdue and due-soon stretches; later takes the rest. */
const PAST = 22
const SOON = 30

/** 9 min, 2 h, 1 h 35 min. */
function dur(min: number) {
  const m = Math.round(Math.abs(min))
  const h = Math.floor(m / 60)
  const r = m % 60
  if (h === 0) return `${r} min`
  return r === 0 ? `${h} h` : `${h} h ${r} min`
}

/**
 * The count overdue as a headline, then every item as a dot on one line of time left, from overdue at the
 * start through now to the horizon. Overdue dots are solid red; due-soon dots are pale with a blue ring and
 * later ones a lighter ring. High priority dots are larger, so an urgent, overdue item stands out from a
 * quiet one. Pointing at or tabbing to a dot names it in a small card above.
 */
export function DeadlineStrip({ title, subtitle, items, soonWithinMin, horizonMin, labels, onSelect }: DeadlineStripProps) {
  const [hot, setHot] = useState<string | null>(null)
  const soon = Math.max(1, soonWithinMin)
  const worst = Math.min(0, ...items.map((it) => it.minutesLeft))
  const lo = -Math.max(soon, Math.ceil(-worst / 15) * 15)
  const hi = Math.max(soon * 2, horizonMin)
  // Three stretches with fixed shares, so a long horizon never crushes the overdue and due-soon items.
  const at = (m: number) => {
    const v = Math.max(lo, Math.min(hi, m))
    if (v <= 0) return PAST * (1 - v / lo)
    if (v <= soon) return PAST + SOON * (v / soon)
    return PAST + SOON + (100 - PAST - SOON) * ((v - soon) / (hi - soon))
  }
  const zoneOf = (left: number): Zone => (left <= 0 ? "overdue" : left <= soon ? "soon" : "later")

  const sorted = [...items].sort((a, b) => a.minutesLeft - b.minutesLeft)
  const overdue = sorted.filter((it) => it.minutesLeft <= 0)
  const first = sorted[0]
  const ticks = [
    { at: 0, label: labels.now },
    { at: soon, label: dur(soon) },
    { at: hi, label: dur(hi) },
  ]
  const time = (it: DeadlineItem) => `${labels[zoneOf(it.minutesLeft)]} · ${dur(it.minutesLeft)}`
  const shown = items.find((it) => it.id === hot)
  const shownAt = shown ? at(shown.minutesLeft) : 0

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.subtitle)}>{subtitle}</p>
      </header>
      <div {...stylex.props(s.wrap)}>
        <div {...stylex.props(s.lead)}>
          <span {...stylex.props(s.top)}>
            <span {...stylex.props(s.big)}>{overdue.length}</span>
            <span {...stylex.props(s.aside)}>{labels.overdue}</span>
          </span>
          {first ? (
            <span {...stylex.props(s.detail)}>
              {first.label} · {time(first)}
            </span>
          ) : null}
        </div>

        <div {...stylex.props(s.plot)}>
          <span aria-hidden {...stylex.props(s.axis)} />
          <span aria-hidden {...stylex.props(s.past)} style={{ width: `${at(0)}%` }} />
          <span aria-hidden {...stylex.props(s.mark, s.markNow)} style={{ insetInlineStart: `${at(0)}%` }} />
          <span aria-hidden {...stylex.props(s.mark, s.markSoon)} style={{ insetInlineStart: `${at(soon)}%` }} />
          <ul aria-label={title} {...stylex.props(s.dots)}>
            {[...sorted].reverse().map((it) => {
              const z = zoneOf(it.minutesLeft)
              const size = it.priority === "high" ? 16 : 10
              return (
                <li key={it.id} {...stylex.props(s.dotItem)} style={{ insetInlineStart: `${at(it.minutesLeft)}%` }}>
                  <button
                    type="button"
                    aria-label={`${it.label}, ${it.detail}, ${time(it)}`}
                    onClick={() => onSelect?.(it.id)}
                    onPointerEnter={() => setHot(it.id)}
                    onPointerLeave={() => setHot((h) => (h === it.id ? null : h))}
                    onFocus={() => setHot(it.id)}
                    onBlur={() => setHot((h) => (h === it.id ? null : h))}
                    {...stylex.props(s.hit)}
                  >
                    <span {...stylex.props(s.dot, DOT[z], hot !== null && hot !== it.id && s.quiet)} style={{ width: size, height: size }} />
                  </button>
                </li>
              )
            })}
          </ul>
          {ticks.map((t, i) => (
            <span
              key={i}
              aria-hidden
              {...stylex.props(s.tick, i === ticks.length - 1 && s.tickLast)}
              style={{ insetInlineStart: `${at(t.at)}%` }}
            >
              {t.label}
            </span>
          ))}
          {shown ? (
            <span
              role="tooltip"
              {...stylex.props(s.tip, shownAt < 18 ? s.tipStart : shownAt > 82 ? s.tipEnd : s.tipCenter)}
              style={{ insetInlineStart: `${shownAt}%` }}
            >
              <span {...stylex.props(s.tipTitle)}>{shown.label}</span>
              <span {...stylex.props(s.tipText)}>{shown.detail}</span>
              <span {...stylex.props(s.tipText)}>{time(shown)}</span>
            </span>
          ) : null}
        </div>

        <ul aria-hidden {...stylex.props(s.legend)}>
          {(["overdue", "soon", "later"] as const).map((z) => (
            <li key={z} {...stylex.props(s.key)}>
              <span {...stylex.props(s.swatch, DOT[z])} />
              {labels[z]}
            </li>
          ))}
        </ul>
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
  wrap: { display: "flex", flexDirection: "column", gap: 8, paddingTop: 0, paddingInline: 16, paddingBottom: 16 },
  lead: { display: "flex", flexDirection: "column", gap: 4, color: "#1C1C1F" },
  top: { display: "flex", alignItems: "baseline", flexWrap: "wrap", columnGap: 8, rowGap: 2, minWidth: 0 },
  big: { fontSize: 28, fontWeight: 500, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", lineHeight: 1, whiteSpace: "nowrap" },
  aside: { fontSize: 13, color: "#4A4A50" },
  detail: { fontSize: 12, color: "#7A7A82", fontVariantNumeric: "tabular-nums", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },

  plot: { position: "relative", height: 44, marginInline: 10, marginTop: 12 },
  axis: { position: "absolute", insetInline: 0, top: 14, height: 1, backgroundColor: "#C9C9CF" },
  // The overdue stretch of the line is hatched faintly in red.
  past: {
    position: "absolute",
    insetInlineStart: 0,
    top: 11,
    height: 7,
    backgroundImage: "repeating-linear-gradient(135deg, rgba(227,32,46,0.35) 0 1px, transparent 1px 4px)",
  },
  mark: { position: "absolute", top: 6, height: 17, width: 0, marginInlineStart: -0.5 },
  markNow: { borderInlineStartWidth: 2, borderInlineStartStyle: "solid", borderInlineStartColor: "#1C1C1F", marginInlineStart: -1 },
  markSoon: { borderInlineStartWidth: 1, borderInlineStartStyle: "dashed", borderInlineStartColor: "#7A7A82" },
  dots: { listStyle: "none", margin: 0, padding: 0 },
  dotItem: { position: "absolute", top: 14, width: 0, height: 0 },
  hit: {
    position: "absolute",
    top: -12,
    insetInlineStart: -12,
    width: 24,
    height: 24,
    padding: 0,
    borderWidth: 0,
    borderRadius: "50%",
    backgroundColor: "transparent",
    display: "grid",
    placeItems: "center",
    cursor: "pointer",
    outline: { default: "none", ":focus-visible": "2px solid #1C1C1F" },
    outlineOffset: 0,
  },
  dot: { display: "block", borderRadius: "50%", boxSizing: "border-box", transitionProperty: "opacity", transitionDuration: "120ms" },
  quiet: { opacity: 0.35 },
  tick: {
    position: "absolute",
    top: 28,
    transform: "translateX(-50%)",
    fontSize: 11,
    color: "#7A7A82",
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },
  tickLast: { transform: "translateX(calc(-100% + 10px))" },
  tip: {
    position: "absolute",
    bottom: "calc(100% - 2px)",
    zIndex: 2,
    display: "flex",
    flexDirection: "column",
    gap: 1,
    maxWidth: 220,
    paddingBlock: 8,
    paddingInline: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E3E3E6",
    backgroundColor: "#FFFFFF",
    pointerEvents: "none",
    whiteSpace: "nowrap",
  },
  tipCenter: { transform: "translateX(-50%)" },
  tipStart: { transform: "translateX(-16px)" },
  tipEnd: { transform: "translateX(calc(-100% + 16px))" },
  tipTitle: { fontSize: 13, fontWeight: 600, color: "#1C1C1F", overflow: "hidden", textOverflow: "ellipsis" },
  tipText: { fontSize: 12, color: "#7A7A82", overflow: "hidden", textOverflow: "ellipsis", fontVariantNumeric: "tabular-nums" },
  legend: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", columnGap: 12, rowGap: 2, fontSize: 11, color: "#7A7A82" },
  key: { display: "inline-flex", alignItems: "center", gap: 5 },
  swatch: { width: 9, height: 9, borderRadius: "50%", boxSizing: "border-box" },
})

const dot = stylex.create({
  overdue: { backgroundColor: "#E3202E" },
  soon: { backgroundColor: "#EAF5FD", borderWidth: 1.5, borderStyle: "solid", borderColor: "#1A8FDB" },
  later: { backgroundColor: "#FFFFFF", borderWidth: 1.5, borderStyle: "solid", borderColor: "#7CC3F2" },
})
const DOT = { overdue: dot.overdue, soon: dot.soon, later: dot.later } as const
