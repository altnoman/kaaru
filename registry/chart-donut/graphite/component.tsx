import * as stylex from "@stylexjs/stylex"

import type { DonutChartProps } from "../_contract"

const SQUARES = 20
const int = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 })
const HATCH = "repeating-linear-gradient(135deg, #E3202E 0 1.5px, transparent 1.5px 4px)"

/** Shares of twenty squares by largest remainder; every part that exists keeps at least one square. */
function allot(values: number[]) {
  const sum = values.reduce((a, b) => a + b, 0) || 1
  const raw = values.map((v) => (v / sum) * SQUARES)
  const out = raw.map((r, i) => (values[i] > 0 ? Math.max(1, Math.floor(r)) : 0))
  let left = SQUARES - out.reduce((a, b) => a + b, 0)
  const order = raw.map((r, i) => ({ i, rem: r - Math.floor(r) })).sort((a, b) => b.rem - a.rem)
  for (let k = 0; left > 0 && k < order.length * 2; k++) {
    const i = order[k % order.length].i
    if (values[i] > 0) {
      out[i] += 1
      left -= 1
    }
  }
  // Taking back from the largest part if the minimum of one pushed the count over.
  while (left < 0) {
    const i = out.indexOf(Math.max(...out))
    out[i] -= 1
    left += 1
  }
  return out
}

/**
 * Share of a whole as one row of twenty squares instead of a ring, grouped by part, with the counts written
 * underneath. Parts go from solid blue down by fill weight: mid blue, pale blue, an outlined square, red
 * hatching, then charcoal. The total leads as a headline.
 */
export function DonutChart({ title, subtitle, segments, centerValue, centerLabel }: DonutChartProps) {
  const parts = segments.slice(0, 6)
  const sum = parts.reduce((n, p) => n + p.value, 0) || 1
  const counts = allot(parts.map((p) => p.value))
  const share = (v: number) => `${int.format((v / sum) * 100)}%`
  const squares = counts.flatMap((c, k) => Array.from({ length: c }, (_, j) => ({ k, j })))

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.subtitle)}>{subtitle}</p>
      </header>
      <div {...stylex.props(s.wrap)}>
        <div {...stylex.props(s.lead)}>
          <span {...stylex.props(s.big)}>{centerValue}</span>
          <span {...stylex.props(s.detail)}>{centerLabel}</span>
        </div>
        <div aria-hidden {...stylex.props(s.squares)}>
          {squares.map(({ k, j }) => (
            <span key={`${k}-${j}`} title={`${parts[k].label} · ${share(parts[k].value)}`} {...stylex.props(s.square, FILL[k])} />
          ))}
        </div>
        <ul aria-label={title} {...stylex.props(s.counts)}>
          {parts.map((p, k) => (
            <li key={p.label} aria-label={`${p.label}: ${int.format(p.value)}, ${share(p.value)}`} {...stylex.props(s.count)}>
              <span aria-hidden {...stylex.props(s.countTop)}>
                <span {...stylex.props(s.swatch, FILL[k])} />
                <span {...stylex.props(s.countValue)}>{int.format(p.value)}</span>
              </span>
              <span aria-hidden {...stylex.props(s.countLabel)}>
                {p.label} · {share(p.value)}
              </span>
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
  detail: { fontSize: 12, color: "#7A7A82" },
  squares: { display: "flex", gap: 4, paddingTop: 4 },
  square: { flex: 1, minWidth: 0, height: 28, maxWidth: 44, borderRadius: 4, boxSizing: "border-box" },
  counts: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", columnGap: 16, rowGap: 8 },
  count: { display: "flex", flexDirection: "column", gap: 1, minWidth: 0 },
  countTop: { display: "inline-flex", alignItems: "center", gap: 6 },
  swatch: { width: 9, height: 9, borderRadius: 2, boxSizing: "border-box", flexShrink: 0 },
  countValue: { fontSize: 15, fontWeight: 600, fontVariantNumeric: "tabular-nums", color: "#1C1C1F" },
  countLabel: { fontSize: 11, color: "#7A7A82", whiteSpace: "nowrap" },
})

const fill = stylex.create({
  f0: { backgroundColor: "#1A8FDB" },
  f1: { backgroundColor: "#7CC3F2" },
  f2: { backgroundColor: "#CDE8FB" },
  f3: { backgroundColor: "#EAF5FD", borderWidth: 1.5, borderStyle: "solid", borderColor: "#1A8FDB" },
  f4: { backgroundColor: "#EAF5FD", backgroundImage: HATCH },
  f5: { backgroundColor: "#4E504F" },
})
const FILL = [fill.f0, fill.f1, fill.f2, fill.f3, fill.f4, fill.f5] as const
