import * as stylex from "@stylexjs/stylex"

import type { StackedChartProps } from "../_contract"

const int = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 })
const HATCH = "repeating-linear-gradient(135deg, #E3202E 0 1.5px, transparent 1.5px 4px)"

/**
 * The total as a headline, then one column per period built from the base up: the first part in solid blue,
 * the second in pale blue, a third hatched in red on top. Columns stand as tall as their total. The tallest
 * one stays in full strength and the rest step back, so the peak reads before the detail.
 */
export function StackedChart({ title, subtitle, labels, series, unit = "", total }: StackedChartProps) {
  const totals = labels.map((_, i) => series.reduce((n, sr) => n + (sr.values[i] ?? 0), 0))
  const max = Math.max(1, ...totals)
  const peak = totals.indexOf(Math.max(...totals))
  const fmt = (v: number) => `${int.format(v)}${unit}`
  const headline = total ?? fmt(totals.reduce((a, b) => a + b, 0))
  const parts = series.slice(0, 3)

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.subtitle)}>{subtitle}</p>
      </header>
      <div {...stylex.props(s.wrap)}>
        <div {...stylex.props(s.lead)}>
          <span {...stylex.props(s.big)}>{headline}</span>
          {labels[peak] !== undefined ? (
            <span {...stylex.props(s.detail)}>
              {labels[peak]} · {fmt(totals[peak])}
            </span>
          ) : null}
        </div>
        <ul aria-label={title} {...stylex.props(s.cols)}>
          {labels.map((l, i) => (
            <li
              key={l}
              title={`${l} · ${parts.map((sr) => `${sr.label} ${fmt(sr.values[i] ?? 0)}`).join(" · ")}`}
              aria-label={`${l}: ${parts.map((sr) => `${sr.label} ${fmt(sr.values[i] ?? 0)}`).join(", ")}`}
              {...stylex.props(s.slot)}
            >
              <span {...stylex.props(s.colArea)}>
                <span {...stylex.props(s.col, i !== peak && s.dim)} style={{ height: `${(totals[i] / max) * 100}%` }}>
                  {[...parts].reverse().map((sr) => {
                    const k = parts.indexOf(sr)
                    const v = sr.values[i] ?? 0
                    return v > 0 ? <span key={sr.id} {...stylex.props(s.seg, SEG[k])} style={{ flexGrow: v }} /> : null
                  })}
                </span>
              </span>
              <span aria-hidden {...stylex.props(s.colLabel)}>
                {l}
              </span>
            </li>
          ))}
        </ul>
        <ul aria-hidden {...stylex.props(s.legend)}>
          {parts.map((sr, k) => (
            <li key={sr.id} {...stylex.props(s.key)}>
              <span {...stylex.props(s.swatch, SEG[k])} />
              {sr.label}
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
  lead: { display: "flex", flexDirection: "column", gap: 4 },
  big: { fontSize: 28, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", color: "#1C1C1F" },
  detail: { fontSize: 12, color: "#7A7A82", fontVariantNumeric: "tabular-nums" },
  cols: { listStyle: "none", margin: 0, padding: 0, paddingTop: 8, display: "flex", alignItems: "stretch", gap: 6 },
  slot: { flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 },
  colArea: { display: "flex", alignItems: "flex-end", height: 140 },
  col: { width: "100%", display: "flex", flexDirection: "column", gap: 1, borderRadius: 2, overflow: "hidden" },
  dim: { opacity: 0.45 },
  seg: { flexBasis: 0, minHeight: 2 },
  colLabel: { fontSize: 11, color: "#7A7A82", textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  legend: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", columnGap: 12, rowGap: 2, fontSize: 11, color: "#7A7A82" },
  key: { display: "inline-flex", alignItems: "center", gap: 5 },
  swatch: { width: 9, height: 9, borderRadius: 2 },
})

const seg = stylex.create({
  base: { backgroundColor: "#1A8FDB" },
  mid: { backgroundColor: "#CDE8FB" },
  top: { backgroundColor: "#EAF5FD", backgroundImage: HATCH },
})
const SEG = [seg.base, seg.mid, seg.top] as const
