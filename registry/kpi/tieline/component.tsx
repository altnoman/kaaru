import { useId } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons"

import type { KpiProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * One key number on a soft frosted tile: the label, the figure in light weight with its currency
 * or unit muted at 0.6 size, the trend as a smooth orchid-into-pink line ending in a pink dot, and
 * a change pill (pink when the move is good) beside the comparison. On phones the tile becomes a
 * full glass card.
 */
export function Kpi({ label, value, unit, delta, upIsGood = true, comparison, trend }: KpiProps) {
  const good = delta === 0 ? null : delta > 0 === upIsGood
  return (
    <div {...stylex.props(s.cell)}>
      <div {...stylex.props(s.labels)}>
        <span {...stylex.props(s.label)}>{label}</span>
      </div>
      <Figure text={`${value}${unit ?? ""}`} />
      {trend && trend.length > 1 ? <Spark values={trend} /> : null}
      <div {...stylex.props(s.foot)}>
        <span {...stylex.props(s.delta, good === true && s.good)}>
          <HugeiconsIcon icon={delta >= 0 ? ArrowUp01Icon : ArrowDown01Icon} size={12} strokeWidth={2} aria-hidden />
          {Math.abs(delta).toFixed(1)}%
          <span {...stylex.props(s.sr)}>{good === null ? "" : good ? ", better" : ", worse"}</span>
        </span>
        <span {...stylex.props(s.prev)}>{comparison}</span>
      </div>
    </div>
  )
}

/** The digits in ink; a currency sign before them or a unit after them muted at 0.6 size. */
function Figure({ text }: { text: string }) {
  const m = /^([^\d-+]*)([-+]?[\d.,:]+)(.*)$/.exec(text)
  const [pre, num, post] = m ? [m[1], m[2], m[3]] : ["", text, ""]
  return (
    <span {...stylex.props(s.big)}>
      {pre ? <span {...stylex.props(s.unit, s.pre)}>{pre}</span> : null}
      {num}
      {post ? <span {...stylex.props(s.unit)}>{post}</span> : null}
    </span>
  )
}

/** A smooth path through the points (Catmull-Rom turned into cubic Béziers). */
function smooth(pts: [number, number][]) {
  if (pts.length < 2) return ""
  let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]
    d += ` C${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`
  }
  return d
}

function Spark({ values }: { values: number[] }) {
  const fill = `kpi-fill-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const max = Math.max(...values)
  const min = Math.min(...values)
  // Keep the line off the edges: 3px clear at the top, 3px at the bottom of the 20px strip.
  const pts = values.map((n, i): [number, number] => [(i / Math.max(values.length - 1, 1)) * 100, 17 - ((n - min) / (max - min || 1)) * 14])
  const line = smooth(pts)
  const last = pts[pts.length - 1]?.[1] ?? 10
  return (
    <span aria-hidden {...stylex.props(s.glyph)}>
      <svg viewBox="0 0 100 20" preserveAspectRatio="none" {...stylex.props(s.svg)}>
        <defs>
          <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#F48ACB" stopOpacity="0.4" />
            <stop offset="1" stopColor="#B98AF7" stopOpacity="0" />
          </linearGradient>
          {/* The line itself: orchid into pink toward the latest point, never black. */}
          <linearGradient id={`${fill}-line`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#B98AF7" />
            <stop offset="1" stopColor="#E86FBD" />
          </linearGradient>
        </defs>
        <path d={`${line} L100 20 L0 20 Z`} fill={`url(#${fill})`} />
        <path d={line} fill="none" stroke={`url(#${fill}-line)`} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span {...stylex.props(s.endDot)} style={{ top: `${(last / 20) * 100}%` }} />
    </span>
  )
}

const s = stylex.create({
  // No border and no rule: the key number sits on its own soft frosted tile. On the phone the tile
  // becomes a full glass card with a light-catching rim.
  cell: {
    position: "relative",
    boxSizing: "border-box",
    display: "grid",
    alignContent: "space-between",
    gap: { default: 4, [PHONE]: 12 },
    minWidth: 0,
    paddingInline: { default: 14, [PHONE]: 16 },
    paddingBlock: { default: 9, [PHONE]: 16 },
    borderWidth: 0,
    borderStyle: "none",
    borderRadius: { default: 12, [PHONE]: 22 },
    backgroundColor: "transparent",
    backgroundImage: {
      // Brighter than the card all the way down, so the bottom edge reads as clearly as the top.
      default: "linear-gradient(180deg, rgba(255, 255, 255, 0.82) 0%, rgba(255, 255, 255, 0.68) 100%)",
      [PHONE]:
        "linear-gradient(180deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 30%), linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.56) 55%, rgba(255, 255, 255, 0.66) 100%)",
    },
    backdropFilter: { default: "none", [PHONE]: "blur(24px) saturate(160%)" },
    WebkitBackdropFilter: { default: "none", [PHONE]: "blur(24px) saturate(160%)" },
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
    "::before": {
      content: '""',
      display: { default: "none", [PHONE]: "block" },
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage:
        "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.35) 30%, rgba(255, 255, 255, 0.05) 55%, rgba(14, 14, 12, 0.07) 80%, rgba(255, 255, 255, 0.55) 100%)",
      maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
      maskClip: "content-box, border-box",
      maskComposite: "exclude",
      pointerEvents: "none",
    },
  },
  labels: { display: "grid", gap: 2, minHeight: { default: 34, [PHONE]: 36 } },
  label: { fontSize: 14, fontWeight: 500 },
  big: { fontSize: 36, fontWeight: 300, letterSpacing: "-0.03em", lineHeight: 1, fontVariantNumeric: "tabular-nums" },
  unit: { color: "#6B6A64", fontSize: "0.6em", marginLeft: 2 },
  pre: { marginLeft: 0, marginRight: 2 },
  glyph: { position: "relative", display: "block", height: 18, width: "100%" },
  // The line fades in from the left so the eye lands on its latest end.
  svg: {
    display: "block",
    width: "100%",
    height: "100%",
    overflow: "visible",
    maskImage: "linear-gradient(to right, transparent 0%, #000 22%)",
  },
  // The latest point: a pink dot set off from the line by a light halo. Never an ink ring.
  endDot: {
    position: "absolute",
    right: -4,
    width: 8,
    height: 8,
    marginTop: -4,
    boxSizing: "border-box",
    borderRadius: 999,
    backgroundColor: "#F48ACB",
    outlineWidth: 2,
    outlineStyle: "solid",
    outlineColor: "rgba(255, 255, 255, 0.95)",
  },
  foot: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" },
  delta: {
    display: "inline-flex",
    alignItems: "center",
    gap: 3,
    height: 22,
    paddingInline: 8,
    borderRadius: 999,
    backgroundColor: "#F0EFEA",
    fontSize: 12,
    fontWeight: 500,
  },
  good: { backgroundColor: "#FBE0F0" },
  prev: { fontSize: 12, color: "#6B6A64", whiteSpace: "nowrap" },
  sr: { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" },
})
