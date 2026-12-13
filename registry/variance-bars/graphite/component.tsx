import * as stylex from "@stylexjs/stylex"

import type { VarianceBarsProps } from "../_contract"

const pct = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })
const signed = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${pct.format(Math.abs(v))}%`

/** A tidy end for the scale: 1, 2, 2.5, 5 or 10 times a power of ten, just past the widest row. */
function niceMax(v: number) {
  const m = Math.max(v, 0.1)
  const p = Math.pow(10, Math.floor(Math.log10(m)))
  for (const k of [1, 2, 2.5, 5, 10]) if (k * p >= m) return k * p
  return 10 * p
}

/**
 * Difference from plan as a dot on one line per row, with plan drawn as a dashed ink line through every row.
 * A thin stem runs from plan to the dot. Rows behind by more than the threshold turn red and stand in full
 * ink; the rest stay blue and gray. The furthest behind leads as the headline.
 */
export function VarianceBars({ title, subtitle, rows, labels, threshold = 0 }: VarianceBarsProps) {
  const max = niceMax(Math.max(...rows.map((r) => Math.abs(r.value)), threshold))
  // Percent from the start edge, with plan in the middle.
  const at = (v: number) => 50 + (Math.max(-max, Math.min(max, v)) / max) * 50
  const worst = [...rows].sort((a, b) => a.value - b.value)[0]
  const attention = (v: number) => v < 0 && Math.abs(v) >= threshold

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.subtitle)}>{subtitle}</p>
      </header>
      <div {...stylex.props(s.wrap)}>
        {worst ? (
          <div {...stylex.props(s.lead)}>
            <span {...stylex.props(s.big)}>{signed(worst.value)}</span>
            <span {...stylex.props(s.detail)}>{worst.label}</span>
          </div>
        ) : null}
        <div aria-hidden {...stylex.props(s.scale)}>
          <span>{labels.behind}</span>
          <span>{labels.ahead}</span>
        </div>
        <ul aria-label={title} {...stylex.props(s.rows)}>
          {rows.map((r) => {
            const over = attention(r.value)
            const onPlan = Math.abs(r.value) < threshold
            const x = at(r.value)
            return (
              <li
                key={r.label}
                aria-label={`${r.label}: ${signed(r.value)}, ${onPlan ? "on plan" : r.value >= 0 ? labels.ahead : labels.behind}`}
                {...stylex.props(s.row)}
              >
                <span aria-hidden {...stylex.props(s.name, over && s.nameOver)}>
                  {r.label}
                  {r.detail ? <span {...stylex.props(s.rowDetail)}>{r.detail}</span> : null}
                </span>
                <span aria-hidden {...stylex.props(s.track)}>
                  {threshold > 0 ? (
                    <span {...stylex.props(s.band)} style={{ insetInlineStart: `${at(-threshold)}%`, width: `${at(threshold) - at(-threshold)}%` }} />
                  ) : null}
                  <span
                    {...stylex.props(s.stem, over ? s.stemOver : s.stemOk)}
                    style={{ insetInlineStart: `${Math.min(50, x)}%`, width: `${Math.abs(x - 50)}%` }}
                  />
                  <span {...stylex.props(s.plan)} />
                  <span {...stylex.props(s.dot, over ? s.dotOver : onPlan ? s.dotQuiet : s.dotOk)} style={{ insetInlineStart: `${x}%` }} />
                </span>
                <span aria-hidden {...stylex.props(s.value, !over && s.valueOk)}>
                  {signed(r.value)}
                </span>
              </li>
            )
          })}
        </ul>
        <ul aria-hidden {...stylex.props(s.legend)}>
          <li {...stylex.props(s.key)}>
            <span {...stylex.props(s.swDot, s.dotOver)} />
            {labels.behind}
          </li>
          <li {...stylex.props(s.key)}>
            <span {...stylex.props(s.swDot, s.dotOk)} />
            {labels.ahead}
          </li>
          {threshold > 0 ? (
            <li {...stylex.props(s.key)}>
              <span {...stylex.props(s.swBand)} />±{pct.format(threshold)}%
            </li>
          ) : null}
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
  lead: { display: "flex", flexDirection: "column", gap: 4, paddingBottom: 4 },
  big: { fontSize: 28, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", color: "#1C1C1F" },
  detail: { fontSize: 12, color: "#7A7A82" },
  scale: { display: "flex", justifyContent: "space-between", gap: 8, fontSize: 11, color: "#7A7A82" },
  rows: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 6 },
  row: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    gridTemplateAreas: '"name value" "track track"',
    alignItems: "center",
    columnGap: 8,
    rowGap: 2,
  },
  name: { gridArea: "name", display: "flex", alignItems: "baseline", gap: 6, fontSize: 12, color: "#7A7A82", minWidth: 0, whiteSpace: "nowrap", overflow: "hidden" },
  nameOver: { color: "#1C1C1F" },
  rowDetail: { fontSize: 11, color: "#7A7A82", overflow: "hidden", textOverflow: "ellipsis" },
  track: { gridArea: "track", position: "relative", display: "block", height: 12 },
  band: { position: "absolute", top: -2, bottom: -2, borderRadius: 3, backgroundColor: "#F7F7F8" },
  stem: { position: "absolute", top: 5, height: 2, borderRadius: 1 },
  stemOk: { backgroundColor: "#CDE8FB" },
  stemOver: { backgroundColor: "#E3202E", opacity: 0.35 },
  plan: {
    position: "absolute",
    insetInlineStart: "50%",
    top: -3,
    bottom: -3,
    width: 0,
    marginInlineStart: -0.5,
    borderInlineStartWidth: 1,
    borderInlineStartStyle: "dashed",
    borderInlineStartColor: "#1C1C1F",
  },
  dot: { position: "absolute", top: 1, width: 10, height: 10, marginInlineStart: -5, borderRadius: "50%" },
  dotOk: { backgroundColor: "#1A8FDB" },
  dotQuiet: { backgroundColor: "#7CC3F2" },
  dotOver: { backgroundColor: "#E3202E" },
  value: { gridArea: "value", fontSize: 12, fontWeight: 600, textAlign: "end", fontVariantNumeric: "tabular-nums", color: "#1C1C1F", whiteSpace: "nowrap" },
  valueOk: { fontWeight: 400, color: "#7A7A82" },
  legend: { listStyle: "none", margin: 0, padding: 0, paddingTop: 4, display: "flex", flexWrap: "wrap", columnGap: 12, rowGap: 2, fontSize: 11, color: "#7A7A82", fontVariantNumeric: "tabular-nums" },
  key: { display: "inline-flex", alignItems: "center", gap: 5 },
  swDot: { width: 8, height: 8, borderRadius: "50%" },
  swBand: { width: 14, height: 8, borderRadius: 2, backgroundColor: "#F7F7F8", borderWidth: 1, borderStyle: "solid", borderColor: "#E3E3E6", boxSizing: "border-box" },
})
