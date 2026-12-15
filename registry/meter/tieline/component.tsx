import * as stylex from "@stylexjs/stylex"

import type { MeterProps } from "../_contract"

const TICKS = 50

/**
 * The value as a 50-tick comb: ticks filled in soft gray up to the value, the rest a faint ink tint,
 * and the planned point as a taller pink bar with a white halo.
 */
export function Meter({ label, value, max, reading, caption, planned, plannedLabel }: MeterProps) {
  const pct = max > 0 ? Math.min(Math.max(value / max, 0), 1) * 100 : 0
  const on = Math.round(pct / 2)
  const plannedPct = planned === undefined || max <= 0 ? null : Math.min(Math.max(planned / max, 0), 1) * 100
  return (
    <div {...stylex.props(s.root)}>
      <div {...stylex.props(s.head)}>
        <span {...stylex.props(s.label)}>{label}</span>
        <span {...stylex.props(s.reading)}>{reading}</span>
      </div>
      <span
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={plannedLabel ? `${reading}. ${plannedLabel}` : reading}
        title={plannedLabel}
        {...stylex.props(s.comb)}
      >
        {Array.from({ length: TICKS }, (_, i) => (
          <span key={i} {...stylex.props(s.tick, i < on && s.tickOn)} />
        ))}
        {plannedPct !== null ? <span {...stylex.props(s.prevMark, s.left(plannedPct))} /> : null}
      </span>
      {caption ? <span {...stylex.props(s.caption)}>{caption}</span> : null}
    </div>
  )
}

const s = stylex.create({
  root: { display: "grid", gap: 8, minWidth: 0, color: "#0E0E0C" },
  head: { display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 8, flexWrap: "wrap" },
  label: { fontSize: 14, fontWeight: 500 },
  reading: { fontSize: 12, color: "#6B6A64", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  comb: { position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", height: 18, width: "100%" },
  tick: { width: 2, height: 14, borderRadius: 2, backgroundColor: "rgba(14, 14, 12, 0.12)" },
  // Filled ticks in a soft gray, never black; the pink mark stays the one accent.
  tickOn: { backgroundColor: "#8C8B84" },
  // The planned point: a taller pink bar with a light halo, no dark edge.
  prevMark: {
    position: "absolute",
    top: -3,
    bottom: -3,
    width: 4,
    marginLeft: -2,
    borderRadius: 2,
    backgroundColor: "#F48ACB",
    outlineWidth: 2,
    outlineStyle: "solid",
    outlineColor: "rgba(255, 255, 255, 0.95)",
  },
  left: (pct: number) => ({ left: `${pct}%` }),
  caption: { fontSize: 12, color: "#6B6A64" },
})
