import * as stylex from "@stylexjs/stylex"

import type { HeatmapProps } from "../_contract"

const int = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 })
/** Band edges as shares of the busiest cell. */
const EDGES = [0.4, 0.6, 0.8] as const
type Band = "low" | "soft" | "mid" | "high"
const BANDS: Band[] = ["low", "soft", "mid", "high"]

/**
 * Rows down the side, columns across: each cell is a small rounded block shaded in four blues by its share of
 * the busiest cell. The busiest cell is outlined in red and leads as the headline, so the peak shows up as a
 * mark on the pattern, not a line in a list.
 */
export function Heatmap({ title, subtitle, rows, columns, values, unit = "" }: HeatmapProps) {
  const flat = values.flat()
  const max = Math.max(1, ...flat)
  let pr = 0
  let pc = 0
  values.forEach((row, r) =>
    row.forEach((v, c) => {
      if (v > (values[pr]?.[pc] ?? -Infinity)) {
        pr = r
        pc = c
      }
    }),
  )
  const band = (v: number): Band => {
    const t = v / max
    return t < EDGES[0] ? "low" : t < EDGES[1] ? "soft" : t < EDGES[2] ? "mid" : "high"
  }
  const fmt = (v: number) => `${int.format(v)}${unit ? ` ${unit}` : ""}`
  const edge = (t: number) => Math.round(t * max)
  const legend: Record<Band, string> = {
    low: `< ${int.format(edge(EDGES[0]))}`,
    soft: `${int.format(edge(EDGES[0]))}–${int.format(edge(EDGES[1]) - 1)}`,
    mid: `${int.format(edge(EDGES[1]))}–${int.format(edge(EDGES[2]) - 1)}`,
    high: `${int.format(edge(EDGES[2]))}+`,
  }
  const peak = values[pr]?.[pc] ?? 0

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.subtitle)}>{subtitle}</p>
      </header>
      <div {...stylex.props(s.wrap)}>
        <div {...stylex.props(s.lead)}>
          <span {...stylex.props(s.big)}>{fmt(peak)}</span>
          <span {...stylex.props(s.detail)}>
            {rows[pr]} · {columns[pc]}
          </span>
        </div>
        <div {...stylex.props(s.scroll)}>
          <div role="table" aria-label={title} {...stylex.props(s.grid)} style={{ gridTemplateColumns: `minmax(36px, max-content) repeat(${columns.length}, minmax(18px, 1fr))` }}>
            <div role="row" {...stylex.props(s.contents)}>
              <span role="columnheader" />
              {columns.map((c) => (
                <span key={c} role="columnheader" {...stylex.props(s.colHead)}>
                  {c}
                </span>
              ))}
            </div>
            {rows.map((r, ri) => (
              <div key={r} role="row" {...stylex.props(s.contents)}>
                <span role="rowheader" {...stylex.props(s.rowHead)}>
                  {r}
                </span>
                {columns.map((c, ci) => {
                  const v = values[ri]?.[ci] ?? 0
                  const isPeak = ri === pr && ci === pc
                  return (
                    <span
                      key={c}
                      role="cell"
                      title={`${r} ${c} · ${fmt(v)}`}
                      aria-label={`${r} ${c}: ${fmt(v)}`}
                      {...stylex.props(s.cell, s[band(v)], isPeak && s.peak)}
                    />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
        <div aria-hidden {...stylex.props(s.legend)}>
          {BANDS.map((k) => (
            <span key={k} {...stylex.props(s.key)}>
              <span {...stylex.props(s.swatch, s[k])} />
              {legend[k]}
            </span>
          ))}
          <span {...stylex.props(s.key)}>
            <span {...stylex.props(s.swatch, s.high, s.peak)} />
            {fmt(peak)}
          </span>
        </div>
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
  detail: { fontSize: 12, color: "#7A7A82" },
  scroll: { overflowX: "auto", minWidth: 0, paddingTop: 4 },
  grid: { display: "grid", columnGap: 3, rowGap: 3, alignItems: "center" },
  contents: { display: "contents" },
  colHead: { fontSize: 11, color: "#7A7A82", textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", paddingBottom: 2 },
  rowHead: { fontSize: 12, color: "#4A4A50", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", paddingInlineEnd: 8 },
  cell: { height: 18, borderRadius: 3, boxSizing: "border-box" },
  low: { backgroundColor: "#EAF5FD" },
  soft: { backgroundColor: "#CDE8FB" },
  mid: { backgroundColor: "#7CC3F2" },
  high: { backgroundColor: "#1A8FDB" },
  peak: { borderWidth: 1.5, borderStyle: "solid", borderColor: "#E3202E" },
  legend: { display: "flex", flexWrap: "wrap", columnGap: 12, rowGap: 2, fontSize: 11, color: "#7A7A82", fontVariantNumeric: "tabular-nums" },
  key: { display: "inline-flex", alignItems: "center", gap: 5 },
  swatch: { width: 10, height: 10, borderRadius: 2, boxSizing: "border-box" },
})
