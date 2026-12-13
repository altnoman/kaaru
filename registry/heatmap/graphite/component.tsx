import * as stylex from "@stylexjs/stylex"

import type { HeatmapProps } from "../_contract"

const int = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 })
/** Band edges as shares of the busiest cell. */
const EDGES = [0.4, 0.6, 0.8] as const
type Band = "low" | "soft" | "mid" | "high"
const BANDS: Band[] = ["low", "soft", "mid", "high"]

/**
 * Rows down the side, columns across: each cell is a small rounded block shaded in four blues. Bands are
 * fixed edges when given, or else shares of the busiest cell. With `alertBelow`, every cell under it is a
 * problem cell: pale with a red outline, so the gaps show up as a pattern, not a list. Without it, the
 * busiest cell gets the red outline and leads as the headline. Cells with no value are a dashed outline, and
 * row names link out when given.
 */
export function Heatmap({
  title,
  subtitle,
  rows,
  columns,
  values,
  unit = "",
  headline,
  detail,
  bands,
  alertBelow,
  missing,
  missingLabel = "No value",
  rowHrefs,
  columnTitles,
}: HeatmapProps) {
  const gone = new Set((missing ?? []).map(([r, c]) => `${r}:${c}`))
  const flat = values.flatMap((row, r) => row.filter((_, c) => !gone.has(`${r}:${c}`)))
  const max = Math.max(1, ...flat)
  let pr = -1
  let pc = -1
  values.forEach((row, r) =>
    row.forEach((v, c) => {
      if (gone.has(`${r}:${c}`)) return
      if (pr < 0 || v > (values[pr]?.[pc] ?? -Infinity)) {
        pr = r
        pc = c
      }
    }),
  )
  const edges = bands ? bands.edges : ([EDGES[0] * max, EDGES[1] * max, EDGES[2] * max] as const)
  const band = (v: number): Band => (v < edges[0] ? "low" : v < edges[1] ? "soft" : v < edges[2] ? "mid" : "high")
  const alert = (v: number) => alertBelow !== undefined && v < alertBelow
  const fmt = (v: number) => `${int.format(v)}${unit ? ` ${unit}` : ""}`
  const edge = (t: number) => Math.round(t * max)
  const legend: Record<Band, string> = bands
    ? { low: bands.labels[0], soft: bands.labels[1], mid: bands.labels[2], high: bands.labels[3] }
    : {
        low: `< ${int.format(edge(EDGES[0]))}`,
        soft: `${int.format(edge(EDGES[0]))}–${int.format(edge(EDGES[1]) - 1)}`,
        mid: `${int.format(edge(EDGES[1]))}–${int.format(edge(EDGES[2]) - 1)}`,
        high: `${int.format(edge(EDGES[2]))}+`,
      }
  const peak = values[pr]?.[pc] ?? 0
  const showPeak = alertBelow === undefined
  const lead = headline !== undefined || detail !== undefined
  const longNames = rows.some((r) => r.length > 8)
  const template = longNames
    ? `minmax(170px, 2.6fr) repeat(${columns.length}, minmax(34px, 1fr))`
    : `minmax(36px, max-content) repeat(${columns.length}, minmax(18px, 1fr))`

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.subtitle)}>{subtitle}</p>
      </header>
      <div {...stylex.props(s.wrap)}>
        <div {...stylex.props(s.lead)}>
          {lead ? (
            <>
              {headline ? <span {...stylex.props(s.big)}>{headline}</span> : null}
              {detail ? <span {...stylex.props(s.detail)}>{detail}</span> : null}
            </>
          ) : (
            <>
              <span {...stylex.props(s.big)}>{fmt(peak)}</span>
              <span {...stylex.props(s.detail)}>
                {rows[pr]} · {columns[pc]}
              </span>
            </>
          )}
        </div>
        <div {...stylex.props(s.scroll)}>
          <div role="table" aria-label={title} {...stylex.props(s.grid)} style={{ gridTemplateColumns: template }}>
            <div role="row" {...stylex.props(s.contents)}>
              <span role="columnheader" />
              {columns.map((c, ci) => (
                <span key={c} role="columnheader" title={columnTitles?.[ci]} {...stylex.props(s.colHead)}>
                  {c}
                </span>
              ))}
            </div>
            {rows.map((r, ri) => (
              <div key={r} role="row" {...stylex.props(s.contents)}>
                {rowHrefs?.[ri] ? (
                  <a role="rowheader" href={rowHrefs[ri]} {...stylex.props(s.rowHead, s.rowLink)}>
                    {r}
                  </a>
                ) : (
                  <span role="rowheader" {...stylex.props(s.rowHead)}>
                    {r}
                  </span>
                )}
                {columns.map((c, ci) => {
                  const name = columnTitles?.[ci] ?? c
                  if (gone.has(`${ri}:${ci}`)) {
                    return <span key={c} role="cell" title={`${r} ${name} · ${missingLabel}`} aria-label={`${r} ${name}: ${missingLabel}`} {...stylex.props(s.cell, s.none)} />
                  }
                  const v = values[ri]?.[ci] ?? 0
                  const isPeak = showPeak && ri === pr && ci === pc
                  return (
                    <span
                      key={c}
                      role="cell"
                      title={`${r} ${name} · ${fmt(v)}`}
                      aria-label={`${r} ${name}: ${fmt(v)}`}
                      {...stylex.props(s.cell, alert(v) ? s.alert : s[band(v)], isPeak && s.peak)}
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
              <span {...stylex.props(s.swatch, k === "low" && alertBelow !== undefined ? s.alert : s[k])} />
              {legend[k]}
            </span>
          ))}
          {showPeak ? (
            <span {...stylex.props(s.key)}>
              <span {...stylex.props(s.swatch, s.high, s.peak)} />
              {fmt(peak)}
            </span>
          ) : null}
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
  wrap: { display: "flex", flexDirection: "column", gap: 8, flexGrow: 1, paddingTop: 0, paddingInline: 16, paddingBottom: 16 },
  lead: { display: "flex", flexDirection: "column", gap: 4 },
  big: { fontSize: 28, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", color: "#1C1C1F" },
  detail: { fontSize: 12, color: "#7A7A82" },
  scroll: { overflowX: "auto", minWidth: 0, marginTop: "auto" },
  grid: { display: "grid", columnGap: 3, rowGap: 3, alignItems: "center" },
  contents: { display: "contents" },
  colHead: { fontSize: 11, color: "#7A7A82", textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", paddingBottom: 2 },
  rowHead: { fontSize: 12, color: "#4A4A50", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", paddingInlineEnd: 8 },
  rowLink: {
    textDecoration: "none",
    color: { default: "#4A4A50", ":hover": "#1C1C1F" },
    borderRadius: 3,
    outline: { default: "none", ":focus-visible": "2px solid #1A8FDB" },
    outlineOffset: 1,
  },
  cell: { height: 18, borderRadius: 3, boxSizing: "border-box" },
  low: { backgroundColor: "#EAF5FD" },
  soft: { backgroundColor: "#CDE8FB" },
  mid: { backgroundColor: "#7CC3F2" },
  high: { backgroundColor: "#1A8FDB" },
  peak: { borderWidth: 1.5, borderStyle: "solid", borderColor: "#E3202E" },
  alert: { backgroundColor: "#EAF5FD", borderWidth: 1.5, borderStyle: "solid", borderColor: "#E3202E" },
  none: { borderWidth: 1, borderStyle: "dashed", borderColor: "#E3E3E6" },
  legend: { display: "flex", flexWrap: "wrap", columnGap: 12, rowGap: 2, fontSize: 11, color: "#7A7A82", fontVariantNumeric: "tabular-nums" },
  key: { display: "inline-flex", alignItems: "center", gap: 5 },
  swatch: { width: 10, height: 10, borderRadius: 2, boxSizing: "border-box" },
})
