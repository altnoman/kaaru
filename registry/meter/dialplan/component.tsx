import * as stylex from "@stylexjs/stylex"

import type { MeterProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Dialplan's slider meter, from the renewals card: the label and reading as a small fact on top, then a
 * 6px pale peach track filled with the rose-to-tangerine gradient up to a white 20px knob with a light
 * edge, 0% and 100% ticks under it, and the share as a light 40px figure with its caption on the right.
 * Marks, the planned marker and `attention` are not drawn in this look.
 */
export function Meter({ label, value, max, reading, caption }: MeterProps) {
  const p = Math.max(0, Math.min(100, (value / (max || 1)) * 100))
  return (
    <div {...stylex.props(s.root)}>
      <div {...stylex.props(s.fact)}>
        <span {...stylex.props(s.factLabel)}>{label}</span>
        <span {...stylex.props(s.factValue)}>{reading}</span>
      </div>
      <div {...stylex.props(s.cover)}>
        <div {...stylex.props(s.gauge)}>
          <span role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={reading} aria-label={label} {...stylex.props(s.wrap)}>
            <span {...stylex.props(s.track)}>
              <span {...stylex.props(s.fill)} style={{ width: `${p}%` }} />
              <span {...stylex.props(s.knob)} style={{ left: `${p}%` }} />
            </span>
            <span aria-hidden {...stylex.props(s.ticks)}>
              <span>0%</span>
              <span>100%</span>
            </span>
          </span>
        </div>
        <span aria-hidden {...stylex.props(s.figWrap)}>
          <span {...stylex.props(s.fig)}>
            {Math.round(p)}
            <sup {...stylex.props(s.unit)}>%</sup>
          </span>
          {caption ? <span {...stylex.props(s.caption)}>{caption}</span> : null}
        </span>
      </div>
    </div>
  )
}

const s = stylex.create({
  root: { display: "grid", gap: { default: 16, [PHONE]: 14 }, minWidth: 0, color: "#232322" },
  fact: { display: "grid", gap: 4, minWidth: 0 },
  factLabel: { fontSize: 12, color: "#6B6B68", whiteSpace: "nowrap" },
  factValue: { fontSize: 15, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  cover: { display: "flex", alignItems: "flex-end", gap: 16 },
  gauge: { flex: "1 1 auto", paddingBottom: 4, minWidth: 0 },
  wrap: { display: "grid", gap: 6, minWidth: 0, width: "100%" },
  track: { position: "relative", display: "block", height: 6, borderRadius: 999, backgroundColor: "#FDECE6" },
  fill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 999,
    backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)",
    backgroundSize: "100% 100%",
  },
  knob: {
    position: "absolute",
    top: "50%",
    width: 20,
    height: 20,
    marginLeft: -10,
    marginTop: -10,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(0,0,0,0.12)",
    boxSizing: "border-box",
  },
  ticks: { display: "flex", justifyContent: "space-between", fontSize: 10, color: "#6B6B68", fontVariantNumeric: "tabular-nums" },
  figWrap: { display: "inline-grid", gap: 2, minWidth: 0 },
  fig: { fontWeight: 300, fontSize: 40, lineHeight: 1, letterSpacing: "-0.035em", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  unit: { fontSize: 11, fontWeight: 400, verticalAlign: "top", position: "relative", top: "0.15em", marginLeft: 3, letterSpacing: 0, color: "#6B6B68" },
  caption: { fontSize: 12, color: "#6B6B68", lineHeight: 1.3 },
})
