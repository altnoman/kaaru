import { useId } from "react"
import * as stylex from "@stylexjs/stylex"

import type { SparklineProps } from "../_contract"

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

/** The digits in ink, a currency sign, "%", "M" or a unit in muted at 0.6 size. */
function Figure({ text }: { text: string }) {
  const m = /^([^\d-+]*)([-+]?[\d.,:]+)(.*)$/.exec(text)
  const [pre, num, post] = m ? [m[1], m[2], m[3]] : ["", text, ""]
  return (
    <span {...stylex.props(styles.figure)}>
      {pre && <span {...stylex.props(styles.unit, styles.pre)}>{pre}</span>}
      {num}
      {post && <span {...stylex.props(styles.unit)}>{post}</span>}
    </span>
  )
}

/**
 * The label, a light figure, and the trend as an orchid-into-pink line over a pink fade that
 * fades in from the left and ends in a pink dot with a light halo.
 */
export function Sparkline({ values, label, current }: SparklineProps) {
  const uid = useId().replace(/:/g, "")
  const v = values
  const max = Math.max(...v)
  const min = Math.min(...v)
  // Keep the line off the edges: 3 px clear at the top, 3 px at the bottom of the 20 px strip.
  const pts = v.map((n, i): [number, number] => [(i / Math.max(v.length - 1, 1)) * 100, 17 - ((n - min) / (max - min || 1)) * 14])
  const line = smooth(pts)
  const last = pts[pts.length - 1]?.[1] ?? 10
  const fill = `spark-fill-${uid}`
  return (
    <div {...stylex.props(styles.root)}>
      <span {...stylex.props(styles.label)}>{label}</span>
      <Figure text={current} />
      <span aria-hidden {...stylex.props(styles.glyph)}>
        <svg viewBox="0 0 100 20" preserveAspectRatio="none" {...stylex.props(styles.svg)}>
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
          {line ? (
            <>
              <path d={`${line} L100 20 L0 20 Z`} fill={`url(#${fill})`} />
              <path
                d={line}
                fill="none"
                stroke={`url(#${fill}-line)`}
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </>
          ) : null}
        </svg>
        {v.length > 0 ? <span {...stylex.props(styles.endDot, styles.top((last / 20) * 100))} /> : null}
      </span>
    </div>
  )
}

const styles = stylex.create({
  root: { display: "grid", gap: 4, minWidth: 0, color: "#0E0E0C" },
  label: { fontSize: 14, fontWeight: 500 },
  figure: { fontSize: 36, fontWeight: 300, letterSpacing: "-0.03em", lineHeight: 1, fontVariantNumeric: "tabular-nums" },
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
    WebkitMaskImage: "linear-gradient(to right, transparent 0%, #000 22%)",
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
  top: (pct: number) => ({ top: `${pct}%` }),
})
