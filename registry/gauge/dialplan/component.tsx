"use client"

import { useId } from "react"
import * as stylex from "@stylexjs/stylex"

import type { GaugeProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Dialplan's ring tile: a frosted 14px-corner tile with the label on top, a light 20px figure with a
 * small muted unit under it, and a half ring on the right, 9px thick with round caps, drawn in a pale
 * peach and filled with the rose-to-tangerine gradient to the value. The subtitle sits quietly at the
 * top right and the caption under the figure. No target band is drawn, so `goodAbove` changes nothing.
 */
export function Gauge({ title, subtitle, value, max, display, unit, caption }: GaugeProps) {
  const uid = useId().replace(/:/g, "")
  const pct = Math.max(0, Math.min(100, (value / (max || 1)) * 100))
  return (
    <div {...stylex.props(s.tile)}>
      <div {...stylex.props(s.text)}>
        <span {...stylex.props(s.label)}>{title}</span>
        {subtitle ? <span {...stylex.props(s.cap)}>{subtitle}</span> : null}
        <span {...stylex.props(s.value)}>
          {display}
          {unit ? <span {...stylex.props(s.unit)}>{unit}</span> : null}
        </span>
        {caption ? <span {...stylex.props(s.foot)}>{caption}</span> : null}
      </div>
      <div {...stylex.props(s.arcBox)}>
        <svg viewBox="0 0 120 66" role="img" aria-label={`${title}: ${display}${unit ? ` ${unit}` : ""} of ${max}`} {...stylex.props(s.arc)}>
          <defs>
            <linearGradient id={`${uid}-a`} gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="110" y2="0">
              <stop offset="0" stopColor="#E0438F" />
              <stop offset="0.55" stopColor="#F2556A" />
              <stop offset="1" stopColor="#F7712B" />
            </linearGradient>
          </defs>
          <path d="M10 60 A50 50 0 0 1 110 60" pathLength={100} fill="none" stroke="#FDE3D3" strokeWidth="9" strokeLinecap="round" />
          {pct > 0 ? (
            <path
              d="M10 60 A50 50 0 0 1 110 60"
              pathLength={100}
              fill="none"
              stroke={`url(#${uid}-a)`}
              strokeWidth="9"
              strokeLinecap="round"
              strokeDasharray={`${pct} 100`}
              {...stylex.props(s.fill)}
            />
          ) : null}
        </svg>
      </div>
    </div>
  )
}

const s = stylex.create({
  tile: {
    boxSizing: "border-box",
    display: "flex",
    alignItems: "stretch",
    gap: 8,
    minWidth: 0,
    paddingBlock: 10,
    paddingInline: { default: 14, [PHONE]: 12 },
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.62)",
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
    color: "#232322",
  },
  text: { flex: "1 1 auto", minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 4 },
  label: { fontSize: 12, color: "#6B6B68", whiteSpace: "nowrap" },
  cap: { fontSize: 11, color: "#6B6B68", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 },
  value: {
    fontSize: { default: 20, [PHONE]: 18 },
    fontWeight: 300,
    letterSpacing: "-0.02em",
    lineHeight: 1.15,
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },
  unit: { fontSize: 12, marginLeft: 1, color: "#6B6B68", letterSpacing: 0 },
  foot: { fontSize: 12, color: "#6B6B68", lineHeight: 1.3, minWidth: 0 },
  arcBox: { alignSelf: "center", display: "grid", flexShrink: 0 },
  arc: { width: { default: 76, "@media (max-width: 1180px)": 40, [PHONE]: 44 }, height: "auto", display: "block" },
  fill: { transitionProperty: "stroke-dasharray", transitionDuration: "220ms" },
})
