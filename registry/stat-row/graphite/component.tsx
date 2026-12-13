import * as stylex from "@stylexjs/stylex"

import type { StatRowProps, StatVisual } from "../_contract"

const PHONE = "@media (max-width: 767px)"
const MID = "@media (min-width: 768px) and (max-width: 1199px)"

const C = {
  surface: "#FFFFFF",
  line: "#E3E3E6",
  ink: "#1C1C1F",
  inkSoft: "#4A4A50",
  muted: "#7A7A82",
  dataMain: "#1A8FDB",
  dataMid: "#7CC3F2",
  dataSoft: "#CDE8FB",
  dataFaint: "#EAF5FD",
  dataAlert: "#E3202E",
}

/**
 * The headline figures as one ledger, not separate tiles: one frame, hairline columns, and under
 * every figure a full-width picture of what the figure means.
 */
export function StatRow({ stats, label }: StatRowProps) {
  return (
    <div role="group" aria-label={label} {...stylex.props(s.ledger)}>
      {stats.map((it, i) => (
        <div key={it.id} {...stylex.props(s.cell, POS[i % 4])}>
          <div {...stylex.props(s.head)}>
            <span {...stylex.props(s.label)}>{it.label}</span>
            {it.note ? <span {...stylex.props(s.note)}>{it.note}</span> : null}
          </div>
          <span {...stylex.props(s.value)}>{it.value}</span>
          {it.visual ? <div {...stylex.props(s.visual)}>{renderVisual(it.visual)}</div> : null}
        </div>
      ))}
    </div>
  )
}

function renderVisual(v: StatVisual) {
  switch (v.kind) {
    case "target":
      return <Target value={v.value} target={v.target} />
    case "share":
      return <Slots share={v.value} slots={v.slots} />
    case "change":
      return <Slope {...v} />
    case "compare":
      return <Steps rows={v.rows} />
  }
}

const pct = (n: number) => `${Math.min(100, Math.max(0, n * 100))}%`

/** Value against target: the bar, the shortfall hatched up to the target tick. */
function Target({ value, target }: { value: number; target: number }) {
  const lo = Math.min(value, target)
  const hi = Math.max(value, target)
  return (
    <span aria-hidden {...stylex.props(v.track)}>
      <span {...stylex.props(v.fill)} style={{ insetInlineStart: 0, width: pct(value) }} />
      {value < target ? <span {...stylex.props(v.short)} style={{ insetInlineStart: pct(lo), width: pct(hi - lo) }} /> : null}
      <span {...stylex.props(v.tick)} style={{ insetInlineStart: pct(target) }} />
    </span>
  )
}

/** A share of a whole: one thin bar per slot, filled from the start. */
function Slots({ share, slots = 40 }: { share: number; slots?: number }) {
  const on = Math.round(share * slots)
  return (
    <span aria-hidden {...stylex.props(v.beds)}>
      {Array.from({ length: slots }, (_, i) => (
        <span key={i} {...stylex.props(v.bed, i < on && v.bedOn)} />
      ))}
    </span>
  )
}

/** A change between two points: the line from then to now across the full width. */
function Slope({ from, to, min, max, fromLabel, toLabel }: { from: number; to: number; min: number; max: number; fromLabel: string; toLabel: string }) {
  const y = (n: number) => 100 - ((n - min) / (max - min || 1)) * 100
  return (
    <span aria-hidden {...stylex.props(v.slope)}>
      <span {...stylex.props(v.slopeEnd)}>{fromLabel}</span>
      <span {...stylex.props(v.slopeArea)}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" {...stylex.props(v.svg)}>
          <line x1={0} x2={100} y1={y(from)} y2={y(to)} vectorEffect="non-scaling-stroke" {...stylex.props(v.line)} />
        </svg>
        <span {...stylex.props(v.dot, v.dotThen)} style={{ insetInlineStart: "0%", top: `${y(from)}%` }} />
        <span {...stylex.props(v.dot, v.dotNow)} style={{ insetInlineStart: "100%", top: `${y(to)}%` }} />
      </span>
      <span {...stylex.props(v.slopeEnd, v.slopeNow)}>{toLabel}</span>
    </span>
  )
}

/** Then and now as stacked bars, each with its period. */
function Steps({ rows }: { rows: { label: string; value: number; current?: boolean }[] }) {
  return (
    <span aria-hidden {...stylex.props(v.steps)}>
      {rows.map((r) => (
        <span key={r.label} {...stylex.props(v.stepRow)}>
          <span {...stylex.props(v.stepLabel, r.current && v.slopeNow)}>{r.label}</span>
          <span {...stylex.props(v.stepTrack)}>
            <span {...stylex.props(v.stepBar, r.current ? v.stepNow : v.stepThen)} style={{ insetInlineStart: 0, width: pct(r.value) }} />
          </span>
        </span>
      ))}
    </span>
  )
}

const s = stylex.create({
  ledger: {
    display: "grid",
    columnGap: 12,
    rowGap: 0,
    width: "100%",
    overflow: "hidden",
    borderRadius: 14,
    backgroundColor: C.surface,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: C.line,
    color: C.ink,
    fontFamily: "inherit",
    gridTemplateColumns: { default: "repeat(4, minmax(0, 1fr))", [MID]: "repeat(2, minmax(0, 1fr))", [PHONE]: "repeat(2, minmax(0, 1fr))" },
  },
  cell: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    minWidth: 0,
    paddingBlock: 12,
    paddingInlineStart: { default: 16, [PHONE]: 12 },
    borderStyle: "solid",
    borderColor: C.line,
    borderWidth: 0,
  },
  head: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    columnGap: 8,
    flexWrap: { default: "nowrap", [PHONE]: "wrap" },
    minWidth: 0,
    lineHeight: 1.25,
  },
  label: { fontSize: 13, color: C.inkSoft, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  note: { fontSize: 12, color: C.muted, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", flexShrink: 1, minWidth: 0 },
  value: {
    fontSize: { default: 28, [PHONE]: 20 },
    fontWeight: 500,
    letterSpacing: "-0.02em",
    fontVariantNumeric: "tabular-nums",
    lineHeight: 1.1,
    color: C.ink,
  },
  visual: { display: "flex", alignItems: "center", height: 20 },
})

const v = stylex.create({
  track: { position: "relative", display: "block", width: "100%", height: 8, borderRadius: 2, backgroundColor: C.dataFaint },
  fill: { position: "absolute", top: 0, bottom: 0, borderRadius: 2, backgroundColor: C.dataMain },
  short: {
    position: "absolute",
    top: 0,
    bottom: 0,
    backgroundImage: `repeating-linear-gradient(135deg, ${C.dataAlert} 0 1.5px, transparent 1.5px 4px)`,
  },
  tick: { position: "absolute", top: -5, bottom: -5, width: 2, marginInlineStart: -1, borderRadius: 1, backgroundColor: C.ink },
  beds: { display: "flex", alignItems: "stretch", gap: 2, width: "100%", height: 18 },
  bed: { flex: 1, borderRadius: 1, backgroundColor: C.dataFaint },
  bedOn: { backgroundColor: C.dataMain },
  slope: { display: "flex", alignItems: "center", gap: 8, width: "100%", height: "100%" },
  slopeEnd: { fontSize: 11, color: C.muted, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  slopeNow: { color: C.ink, fontWeight: 600 },
  slopeArea: { position: "relative", flex: 1, height: 16, marginInline: 4 },
  svg: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%", overflow: "visible" },
  line: { stroke: C.dataMid, strokeWidth: 2 },
  dot: { position: "absolute", width: 8, height: 8, borderRadius: "50%", marginTop: -4, marginInlineStart: -4, boxSizing: "border-box" },
  dotThen: { backgroundColor: C.surface, borderWidth: 1.5, borderStyle: "solid", borderColor: C.muted },
  dotNow: { backgroundColor: C.dataAlert },
  steps: { display: "flex", flexDirection: "column", justifyContent: "center", gap: 2, width: "100%" },
  stepRow: { display: "flex", alignItems: "center", gap: 8 },
  stepLabel: { fontSize: 10, lineHeight: 1, color: C.muted, width: "2.6rem", flexShrink: 0, fontVariantNumeric: "tabular-nums" },
  stepTrack: { position: "relative", flex: 1, height: 6 },
  stepBar: { position: "absolute", top: 0, bottom: 0, borderRadius: 2 },
  stepThen: { backgroundColor: C.dataSoft },
  stepNow: { backgroundColor: C.dataMain },
})

/**
 * The 12px column gap is the space before each divider, and the divider is the start edge of a
 * column. On two-column widths the second row gets a top line instead.
 */
const pos = stylex.create({
  c0: { paddingInlineEnd: 4, borderInlineStartWidth: 0 },
  c1: { paddingInlineEnd: { default: 4, [MID]: 16, [PHONE]: 12 }, borderInlineStartWidth: 1 },
  c2: {
    paddingInlineEnd: { default: 4, [MID]: 16, [PHONE]: 16 },
    marginInlineEnd: { default: 0, [MID]: -12, [PHONE]: -12 },
    borderInlineStartWidth: { default: 1, [MID]: 0, [PHONE]: 0 },
    borderTopWidth: { default: 0, [MID]: 1, [PHONE]: 1 },
  },
  c3: { paddingInlineEnd: { default: 16, [PHONE]: 12 }, borderInlineStartWidth: 1, borderTopWidth: { default: 0, [MID]: 1, [PHONE]: 1 } },
})
const POS = [pos.c0, pos.c1, pos.c2, pos.c3] as const
