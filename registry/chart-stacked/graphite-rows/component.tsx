import * as stylex from "@stylexjs/stylex"

import type { StackedChartProps } from "../_contract"

const int = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 })

/**
 * The total as a headline, then one thin segmented bar per period, its name and total on a line above.
 * Bar length is the period's total against the largest one, so size and make-up read together; the parts
 * run from solid blue through mid blue to pale blue, split by small gaps.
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
        <ul aria-label={title} {...stylex.props(s.rows)}>
          {labels.map((l, i) => (
            <li key={l} aria-label={`${l}: ${parts.map((sr) => `${sr.label} ${fmt(sr.values[i] ?? 0)}`).join(", ")}`} {...stylex.props(s.row)}>
              <span aria-hidden {...stylex.props(s.line)}>
                <span {...stylex.props(s.name)}>{l}</span>
                <span {...stylex.props(s.value)}>{fmt(totals[i])}</span>
              </span>
              <span aria-hidden {...stylex.props(s.track)}>
                <span {...stylex.props(s.bar)} style={{ width: `${(totals[i] / max) * 100}%` }}>
                  {parts.map((sr, k) => {
                    const v = sr.values[i] ?? 0
                    return v > 0 ? (
                      <span
                        key={sr.id}
                        title={`${sr.label} · ${fmt(v)}`}
                        {...stylex.props(s.seg, SEG[k])}
                        style={{ width: `${(v / (totals[i] || 1)) * 100}%` }}
                      />
                    ) : null
                  })}
                </span>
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
  wrap: { display: "flex", flexDirection: "column", gap: 10, paddingTop: 0, paddingInline: 16, paddingBottom: 16 },
  lead: { display: "flex", flexDirection: "column", gap: 4 },
  big: { fontSize: 28, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", color: "#1C1C1F" },
  detail: { fontSize: 12, color: "#7A7A82", fontVariantNumeric: "tabular-nums" },
  rows: { listStyle: "none", margin: 0, padding: 0, paddingTop: 4, display: "flex", flexDirection: "column", gap: 7 },
  row: { display: "flex", flexDirection: "column", gap: 4, color: "#1C1C1F" },
  line: { display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 },
  name: { fontSize: 13, fontWeight: 600, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  value: { fontSize: 13, fontVariantNumeric: "tabular-nums", color: "#4A4A50", whiteSpace: "nowrap" },
  track: { display: "flex", height: 9 },
  bar: { display: "flex", gap: 2, height: "100%" },
  seg: { height: "100%", borderRadius: 2 },
  legend: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", columnGap: 12, rowGap: 2, fontSize: 11, color: "#7A7A82" },
  key: { display: "inline-flex", alignItems: "center", gap: 6 },
  swatch: { width: 9, height: 9, borderRadius: 2 },
})

const seg = stylex.create({
  first: { backgroundColor: "#1A8FDB" },
  second: { backgroundColor: "#7CC3F2" },
  third: { backgroundColor: "#CDE8FB" },
})
const SEG = [seg.first, seg.second, seg.third] as const
