import * as stylex from "@stylexjs/stylex"

import type { LiveItem, LiveNowProps } from "../_contract"

const MOBILE = "@media (max-width: 767px)"
/** Below this the ledger folds to two columns. */
const NARROW = "@media (max-width: 1099px)"
const BEDS = 40

/**
 * The live figures as one ledger, not a row of tiles: one frame, hairline columns, and under every figure a
 * full-width picture of what it means. A figure with a limit gets a row of thin slots filled up to its share;
 * one with recent readings gets a single line from the first to the latest, a hollow dot where it started and
 * a solid one for now. Critical figures fill their marks in red; everything else stays blue.
 */
export function LiveNow({ title, subtitle, items }: LiveNowProps) {
  const cols = Math.max(1, Math.min(4, items.length))
  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.subtitle)}>{subtitle}</p>
      </header>
      <ul aria-label={title} {...stylex.props(s.ledger)} style={{ ["--cols" as string]: cols }}>
        {items.map((it, i) => (
          <li
            key={it.id}
            {...stylex.props(
              s.cell,
              START[Number(i % cols !== 0) * 2 + Number(i % 2 !== 0)],
              TOP[Number(i >= cols) * 2 + Number(i >= 2)],
            )}
          >
            <div {...stylex.props(s.cellHead)}>
              <span {...stylex.props(s.label)}>{it.label}</span>
              {it.limit ? <span {...stylex.props(s.note)}>{Math.round((it.limit.value / (it.limit.max || 1)) * 100)}%</span> : null}
            </div>
            <span {...stylex.props(s.value)}>
              {it.value}
              {it.unit ? <span {...stylex.props(s.unit)}>{it.unit}</span> : null}
            </span>
            <div {...stylex.props(s.visual)}>
              <Visual item={it} />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Visual({ item }: { item: LiveItem }) {
  const hot = item.tone === "critical"
  if (item.limit) {
    const on = Math.round(Math.min(1, Math.max(0, item.limit.value / (item.limit.max || 1))) * BEDS)
    return (
      <span role="img" aria-label={`${item.limit.value} of ${item.limit.max}`} {...stylex.props(v.beds)}>
        {Array.from({ length: BEDS }, (_, i) => (
          <span key={i} {...stylex.props(v.bed, i < on && (hot ? v.bedHot : v.bedOn))} />
        ))}
      </span>
    )
  }
  const pts = item.trend && item.trend.length > 1 ? item.trend : null
  if (!pts) return null
  const lo = Math.min(...pts)
  const hi = Math.max(...pts)
  const y = (n: number) => 90 - ((n - lo) / (hi - lo || 1)) * 80
  const x = (i: number) => (i / (pts.length - 1)) * 100
  return (
    <span role="img" aria-label={`From ${pts[0]} to ${pts[pts.length - 1]}`} {...stylex.props(v.slope)}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden {...stylex.props(v.svg)}>
        <polyline
          points={pts.map((n, i) => `${x(i).toFixed(2)},${y(n).toFixed(2)}`).join(" ")}
          fill="none"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          strokeLinecap="round"
          {...stylex.props(v.line)}
        />
      </svg>
      <span {...stylex.props(v.dot, v.dotThen)} style={{ insetInlineStart: "0%", top: `${y(pts[0])}%` }} />
      <span {...stylex.props(v.dot, hot ? v.dotHot : v.dotNow)} style={{ insetInlineStart: "100%", top: `${y(pts[pts.length - 1])}%` }} />
    </span>
  )
}

const s = stylex.create({
  card: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    boxSizing: "border-box",
    minWidth: 0,
    overflow: "hidden",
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
  ledger: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: "grid",
    gridTemplateColumns: { default: "repeat(var(--cols), minmax(0, 1fr))", [NARROW]: "repeat(2, minmax(0, 1fr))" },
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "#E3E3E6",
  },
  cell: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    minWidth: 0,
    paddingBlock: 12,
    paddingInline: { default: 16, [MOBILE]: 12 },
    borderStyle: "solid",
    borderColor: "#E3E3E6",
    borderWidth: 0,
  },
  cellHead: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    columnGap: 8,
    flexWrap: { default: "nowrap", [MOBILE]: "wrap" },
    minWidth: 0,
    lineHeight: 1.25,
  },
  label: { fontSize: 13, color: "#4A4A50", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  note: { fontSize: 12, color: "#7A7A82", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" },
  value: {
    fontSize: { default: 28, [MOBILE]: 20 },
    fontWeight: 500,
    letterSpacing: "-0.02em",
    fontVariantNumeric: "tabular-nums",
    lineHeight: 1.1,
    color: "#1C1C1F",
    whiteSpace: "nowrap",
  },
  unit: { marginInlineStart: 4, fontSize: 13, fontWeight: 400, letterSpacing: 0, color: "#7A7A82" },
  visual: { display: "flex", alignItems: "center", height: 20 },
})

/**
 * Hairline columns: a start line on every cell that does not open a row, a top line on every later row.
 * Indexed by [on the wide grid][on the two-column grid].
 */
const edge = stylex.create({
  start00: { borderInlineStartWidth: 0 },
  start01: { borderInlineStartWidth: { default: 0, [NARROW]: 1 } },
  start10: { borderInlineStartWidth: { default: 1, [NARROW]: 0 } },
  start11: { borderInlineStartWidth: 1 },
  top00: { borderTopWidth: 0 },
  top01: { borderTopWidth: { default: 0, [NARROW]: 1 } },
  top10: { borderTopWidth: { default: 1, [NARROW]: 0 } },
  top11: { borderTopWidth: 1 },
})
const START = [edge.start00, edge.start01, edge.start10, edge.start11] as const
const TOP = [edge.top00, edge.top01, edge.top10, edge.top11] as const

const v = stylex.create({
  beds: { display: "flex", alignItems: "stretch", gap: 2, width: "100%", height: 18 },
  bed: { flex: 1, minWidth: 1, borderRadius: 1, backgroundColor: "#EAF5FD" },
  bedOn: { backgroundColor: "#1A8FDB" },
  bedHot: { backgroundColor: "#E3202E" },
  slope: { position: "relative", display: "block", flex: 1, height: 16, marginInline: 4 },
  svg: { position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" },
  line: { stroke: "#7CC3F2", strokeWidth: 2 },
  dot: { position: "absolute", width: 8, height: 8, boxSizing: "border-box", borderRadius: "50%", marginTop: -4, marginInlineStart: -4 },
  dotThen: { backgroundColor: "#FFFFFF", borderWidth: 1.5, borderStyle: "solid", borderColor: "#7A7A82" },
  dotNow: { backgroundColor: "#1A8FDB" },
  dotHot: { backgroundColor: "#E3202E" },
})
