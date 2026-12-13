import * as stylex from "@stylexjs/stylex"

import type { VarianceBarsProps } from "../_contract"

const MOBILE = "@media (max-width: 767px)"
const pct = new Intl.NumberFormat("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })

const signed = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${pct.format(Math.abs(v))}%`

/** A fixed scale: a full half-bar is 10% either side of plan, so rows compare across cards. */
const MAX = 10

/**
 * Difference from plan as a bar from a center line: it grows toward the inline end when ahead and toward
 * the start when behind, so the bar always points to the better side and mirrors in right-to-left.
 * Ahead is solid blue, behind is an outline; behind by more than the threshold wears fine hatching. A row
 * from a stale feed is muted, never hidden. The two ends of the scale are named once above.
 */
export function VarianceBars({ title, subtitle, rows, labels, threshold = 0 }: VarianceBarsProps) {
  const half = (v: number) => `${(Math.min(1, Math.abs(v) / MAX) * 50).toFixed(2)}%`

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.subtitle)}>{subtitle}</p>
      </header>
      <div {...stylex.props(s.body)}>
        <div aria-hidden {...stylex.props(s.row, s.scaleRow)}>
          <span {...stylex.props(s.scale)}>
            <span>{labels.behind}</span>
            <span>{labels.ahead}</span>
          </span>
        </div>
        <ul aria-label={title} {...stylex.props(s.list)}>
          {rows.map((r) => {
            const ahead = r.value >= 0
            const attention = threshold > 0 && r.value < -threshold
            const w = half(r.value)
            return (
              <li key={r.label} {...stylex.props(s.row)}>
                <span {...stylex.props(s.name)}>
                  <span {...stylex.props(s.label)}>{r.label}</span>
                  {r.detail ? <span {...stylex.props(s.detail)}>{r.detail}</span> : null}
                </span>
                <span
                  role="img"
                  aria-label={`${r.label}: ${signed(r.value)}, ${ahead ? labels.ahead : labels.behind}${r.stale ? ", data out of date" : ""}`}
                  {...stylex.props(s.bar)}
                >
                  <span {...stylex.props(s.track)} />
                  <span {...stylex.props(s.axis)} />
                  <span
                    {...stylex.props(s.fill, ahead ? s.ahead : s.behind, attention && s.attention, r.stale && s.muted)}
                    style={ahead ? { insetInlineStart: "50%", width: w } : { insetInlineEnd: "50%", width: w }}
                  />
                </span>
                <span {...stylex.props(s.value)}>{signed(r.value)}</span>
              </li>
            )
          })}
        </ul>
        <ul aria-hidden {...stylex.props(s.legend)}>
          <li {...stylex.props(s.key)}>
            <span {...stylex.props(s.swatch, s.ahead)} />
            {labels.ahead}
          </li>
          <li {...stylex.props(s.key)}>
            <span {...stylex.props(s.swatch, s.behind)} />
            {labels.behind}
          </li>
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
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(42,51,66,0.075)",
    backgroundColor: "#FFFFFF",
    color: "#2A3342",
    fontFamily: "inherit",
  },
  head: { display: "flex", flexDirection: "column", gap: 2, paddingTop: 18, paddingInline: 20 },
  title: { margin: 0, fontSize: 16, fontWeight: 500, color: "#2A3342", letterSpacing: "-0.01em", lineHeight: 1.3 },
  subtitle: { margin: 0, fontSize: 12.5, color: "#6E7480", lineHeight: 1.4 },
  body: { display: "flex", flexDirection: "column", gap: 8, padding: 20, paddingTop: 16 },
  list: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" },
  row: {
    display: "grid",
    gridTemplateColumns: { default: "minmax(0, 160px) minmax(0, 1fr) 64px", [MOBILE]: "minmax(0, 1fr) auto" },
    gridTemplateAreas: { default: '"name bar value"', [MOBILE]: '"name value" "bar bar"' },
    columnGap: 14,
    rowGap: 6,
    alignItems: "center",
    paddingBlock: 9,
    borderBlockStartWidth: 1,
    borderBlockStartStyle: "solid",
    borderBlockStartColor: "rgba(42,51,66,0.04)",
  },
  scaleRow: { paddingBlock: 0, borderBlockStartWidth: 0, gridTemplateAreas: { default: '". bar ."', [MOBILE]: '"bar bar"' } },
  scale: { gridArea: "bar", display: "flex", justifyContent: "space-between", gap: 8, fontSize: 11, color: "#6E7480" },
  name: { gridArea: "name", display: "flex", flexDirection: "column", gap: 1, minWidth: 0 },
  label: { fontSize: 13, fontWeight: 500, color: "#2A3342", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  detail: { fontSize: 11.5, color: "#6E7480", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  bar: { gridArea: "bar", position: "relative", display: "block", height: 10, minWidth: 80, width: "100%" },
  track: { position: "absolute", insetInline: 0, top: 4, height: 2, backgroundColor: "#EFEFF1", borderRadius: 999 },
  axis: { position: "absolute", insetInlineStart: "50%", top: -1, bottom: -1, width: 1, backgroundColor: "rgba(42,51,66,0.11)" },
  fill: { position: "absolute", top: 1, height: 8 },
  ahead: { backgroundColor: "#3284F6", borderStartEndRadius: 2, borderEndEndRadius: 2 },
  behind: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: "#3284F6",
    borderStartStartRadius: 2,
    borderEndStartRadius: 2,
  },
  attention: {
    backgroundColor: "rgba(29,81,141,0.07)",
    backgroundImage: "repeating-linear-gradient(135deg, rgba(29,81,141,0.22) 0 1px, transparent 1px 4px)",
  },
  muted: { opacity: 0.45 },
  value: { gridArea: "value", fontSize: 13, fontWeight: 500, color: "#2A3342", fontVariantNumeric: "tabular-nums", textAlign: "end", whiteSpace: "nowrap" },
  legend: { listStyle: "none", margin: 0, padding: 0, paddingTop: 6, display: "flex", flexWrap: "wrap", gap: 14, fontSize: 12, color: "#5E6673" },
  key: { display: "inline-flex", alignItems: "center", gap: 6, fontVariantNumeric: "tabular-nums" },
  swatch: { display: "block", flexShrink: 0, width: 14, height: 8, borderRadius: 2, boxSizing: "border-box" },
})
