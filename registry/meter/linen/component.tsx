import * as stylex from "@stylexjs/stylex"

import type { MeterProps } from "../_contract"

/**
 * A white tile: the name over a firm reading, a thin blue bar on a gray track, and a dashed ink marker
 * where the plan says the value should be by now, named in a quiet line underneath. Falling behind the
 * mark is told in words, never by a warning color.
 */
export function Meter({ label, value, max, reading, caption, planned, plannedLabel, attention = false }: MeterProps) {
  const share = (v: number) => Math.max(0, Math.min(1, v / (max || 1)))
  const plan = planned !== undefined ? share(planned) : undefined
  return (
    <div {...stylex.props(s.tile)}>
      <span {...stylex.props(s.name)}>{label}</span>
      <span {...stylex.props(s.pct, attention && s.cyan)}>
        {reading}
        {attention ? <span {...stylex.props(s.sr)}>. Needs a look</span> : null}
      </span>
      <span
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={plannedLabel ? `${reading}. ${plannedLabel}` : reading}
        {...stylex.props(s.prog)}
      >
        <span {...stylex.props(s.progFill, attention && s.progAttention)} style={{ width: `${share(value) * 100}%` }} />
        {plan !== undefined && plan < 1 ? <span aria-hidden {...stylex.props(s.progMark)} style={{ insetInlineStart: `${plan * 100}%` }} /> : null}
      </span>
      {plannedLabel ? <span {...stylex.props(s.small)}>{plannedLabel}</span> : null}
      {caption ? <span {...stylex.props(s.small)}>{caption}</span> : null}
    </div>
  )
}

const s = stylex.create({
  tile: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    width: "100%",
    boxSizing: "border-box",
    minWidth: 0,
    paddingBlock: 14,
    paddingInline: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(42,51,66,0.075)",
    backgroundColor: "#FFFFFF",
    color: "#2A3342",
    fontFamily: "inherit",
  },
  name: { fontSize: 12.5, fontWeight: 500, color: "#5E6673", lineHeight: 1.3 },
  pct: { fontSize: 15, fontWeight: 500, fontVariantNumeric: "tabular-nums", color: "#2A3342" },
  // Text never takes an accent color: attention stays ink.
  cyan: { color: "#2A3342" },
  prog: { position: "relative", display: "block", height: 6, borderRadius: 999, backgroundColor: "#EFEFF1", minWidth: 60 },
  progFill: { position: "absolute", insetBlock: 0, insetInlineStart: 0, borderRadius: 999, backgroundColor: "#3284F6" },
  progAttention: { backgroundColor: "#3284F6" },
  progMark: {
    position: "absolute",
    top: -4,
    bottom: -4,
    width: 0,
    borderInlineStartWidth: 2,
    borderInlineStartStyle: "dashed",
    borderInlineStartColor: "#2A3342",
  },
  small: { fontSize: 12.5, color: "#5E6673", lineHeight: 1.4 },
  sr: { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" },
})
