import { useId } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons"

import type { BandItem, BandPicture, KpiBandProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const MID = "@media (min-width: 861px) and (max-width: 1180px)"

/** The glass sheen: a top highlight over a translucent white fill. */
const SHEEN =
  "linear-gradient(180deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 30%), linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.56) 55%, rgba(255, 255, 255, 0.66) 100%)"
const BLUR = "blur(24px) saturate(160%)"
/** The glass rim: a gradient hairline that catches light top left and dims bottom right, instead of a solid border. */
const RIM =
  "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.35) 30%, rgba(255, 255, 255, 0.05) 55%, rgba(14, 14, 12, 0.07) 80%, rgba(255, 255, 255, 0.55) 100%)"
/** Soft gray steps for the parts, no black: the largest share is the deepest gray. */
const SHADES = ["#7A7972", "#94938C", "#ABAAA3", "#C0BFB8", "#D2D1CA", "#E0DFD8"]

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

/** The digits in ink, a currency sign, "%" or "M" in muted at 0.6 size. */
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

/** Each number's small picture: a trend that ends in a dot, a 50-tick rate comb with last period's mark, or the parts pill. */
function Picture({ g, id }: { g: BandPicture; id: string }) {
  if (g.kind === "trend") {
    const v = g.values
    const max = Math.max(...v)
    const min = Math.min(...v)
    // Keep the line off the edges: 3 px clear at the top, 3 px at the bottom of the 20 px strip.
    const pts = v.map((n, i): [number, number] => [(i / Math.max(v.length - 1, 1)) * 100, 17 - ((n - min) / (max - min || 1)) * 14])
    const line = smooth(pts)
    const last = pts[pts.length - 1]?.[1] ?? 10
    const fill = `${id}-fill`
    return (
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
    )
  }
  if (g.kind === "rate") {
    const on = Math.round(g.value / 2)
    return (
      <span aria-hidden {...stylex.props(styles.glyph, styles.comb)}>
        {Array.from({ length: 50 }, (_, i) => (
          <span key={i} {...stylex.props(styles.tick, i < on && styles.tickOn)} />
        ))}
        <span {...stylex.props(styles.prevMark, styles.left(g.previous))} />
      </span>
    )
  }
  const total = g.parts.reduce((a, p) => a + p.value, 0) || 1
  return (
    <span aria-hidden {...stylex.props(styles.glyph, styles.mixWrap)}>
      <span {...stylex.props(styles.mix)}>
        {g.parts.map((p, i) => (
          <span
            key={`${p.label}-${i}`}
            title={`${p.label} ${Math.round((p.value / total) * 100)}%`}
            {...stylex.props(styles.seg, styles.part(p.value, SHADES[i] ?? SHADES[5]))}
          />
        ))}
      </span>
    </span>
  )
}

function Cell({ k, id }: { k: BandItem; id: string }) {
  const d = k.delta
  const good = d === 0 ? null : d > 0 === (k.upIsGood ?? true)
  return (
    <li {...stylex.props(styles.cell)}>
      <div {...stylex.props(styles.labels)}>
        <span {...stylex.props(styles.label)}>{k.label}</span>
        {k.note && <span {...stylex.props(styles.note)}>{k.note}</span>}
      </div>
      <Figure text={k.value} />
      {k.picture ? <Picture g={k.picture} id={id} /> : null}
      <div {...stylex.props(styles.foot)}>
        <span {...stylex.props(styles.delta, good === true && styles.good)}>
          <HugeiconsIcon icon={d >= 0 ? ArrowUp01Icon : ArrowDown01Icon} size={12} strokeWidth={2} aria-hidden />
          {Math.abs(d).toFixed(1)}%<span {...stylex.props(styles.sr)}>{good === null ? "" : good ? ", better" : ", worse"}</span>
        </span>
        <span {...stylex.props(styles.prev)}>{k.comparison}</span>
      </div>
    </li>
  )
}

/** Tieline's Key numbers: frosted tiles in one glass card, each figure with a small picture of what it is; a snap carousel of glass cards on the phone. */
export function KpiBand({ title, subtitle, items }: KpiBandProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const n = Math.max(1, Math.min(items.length, 6))
  return (
    <section aria-labelledby={`${uid}-h`} {...stylex.props(styles.card)}>
      <header {...stylex.props(styles.head)}>
        <div {...stylex.props(styles.titles)}>
          <h2 id={`${uid}-h`} {...stylex.props(styles.title)}>
            {title}
          </h2>
          {subtitle && <p {...stylex.props(styles.sub)}>{subtitle}</p>}
        </div>
      </header>
      <ul {...stylex.props(styles.band, cols[`c${n}` as keyof typeof cols])}>
        {items.map((k, i) => (
          <Cell key={k.id} k={k} id={`kb${uid}-${i}`} />
        ))}
      </ul>
    </section>
  )
}

const styles = stylex.create({
  // One even 10 px frame around the tiles, the same as the gutters between them, with
  // the card's 22 px corners and the tiles' 12 px corners concentric (22 = 12 + 10).
  // On the phone the frame drops and the tiles sit straight on the page.
  card: {
    position: "relative",
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    gap: { default: 10, [PHONE]: 14 },
    paddingBlock: { default: 10, [PHONE]: 0 },
    paddingInline: { default: 10, [PHONE]: 0 },
    borderRadius: 22,
    backgroundColor: "transparent",
    backgroundImage: { default: SHEEN, [PHONE]: "none" },
    backdropFilter: { default: BLUR, [PHONE]: "none" },
    WebkitBackdropFilter: { default: BLUR, [PHONE]: "none" },
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
    "::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage: RIM,
      maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
      maskClip: "content-box, border-box",
      maskOrigin: "content-box, border-box",
      maskComposite: "exclude",
      WebkitMaskComposite: "xor",
      pointerEvents: "none",
      display: { default: "block", [PHONE]: "none" },
    },
  },
  // The heading lines up with the text inside the tiles.
  head: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 38,
    paddingInline: { default: 14, [PHONE]: 0 },
    paddingTop: { default: 4, [PHONE]: 0 },
  },
  titles: { display: "grid", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.005em", color: "#0E0E0C" },
  sub: { margin: 0, fontSize: 13, color: "#6B6A64", lineHeight: 1.4 },
  band: {
    display: "grid",
    gridAutoFlow: { default: "row", [PHONE]: "column" },
    gridAutoColumns: { default: null, [PHONE]: "62%" },
    rowGap: { default: 10, [PHONE]: 0 },
    columnGap: 10,
    overflowX: { default: "visible", [PHONE]: "auto" },
    scrollSnapType: { default: null, [PHONE]: "x mandatory" },
    scrollPaddingInline: 16,
    overscrollBehaviorX: "contain",
    scrollbarWidth: "none",
    marginBlock: 0,
    marginInline: { default: 0, [PHONE]: -16 },
    paddingBlock: 0,
    paddingInline: { default: 0, [PHONE]: 16 },
    listStyle: "none",
  },
  cell: {
    position: "relative",
    display: "grid",
    alignContent: "space-between",
    gap: { default: 4, [PHONE]: 12 },
    minWidth: 0,
    paddingInline: { default: 14, [PHONE]: 16 },
    paddingBlock: { default: 9, [PHONE]: 16 },
    // No dividers and no rule: each key number sits on its own soft frosted tile inside
    // the glass card, and the gutters between tiles do the separating. On the phone the
    // tiles become full glass cards with the gradient rim.
    borderWidth: 0,
    borderStyle: "none",
    borderRadius: { default: 12, [PHONE]: 22 },
    backgroundColor: "transparent",
    backgroundImage: {
      // Brighter than the card all the way down, so the bottom edge reads as clearly as the top.
      default: "linear-gradient(180deg, rgba(255, 255, 255, 0.82) 0%, rgba(255, 255, 255, 0.68) 100%)",
      [PHONE]: SHEEN,
    },
    backdropFilter: { default: "none", [PHONE]: BLUR },
    WebkitBackdropFilter: { default: "none", [PHONE]: BLUR },
    scrollSnapAlign: "start",
    "::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage: RIM,
      maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
      maskClip: "content-box, border-box",
      maskOrigin: "content-box, border-box",
      maskComposite: "exclude",
      WebkitMaskComposite: "xor",
      pointerEvents: "none",
      display: { default: "none", [PHONE]: "block" },
    },
  },
  labels: { display: "grid", gap: 2, minHeight: { default: 34, [PHONE]: 36 } },
  label: { fontSize: 14, fontWeight: 500 },
  note: { fontSize: 12, color: "#6B6A64" },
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
  left: (pct: number) => ({ left: `${pct}%` }),
  comb: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  tick: { width: 2, height: 14, borderRadius: 2, backgroundColor: "rgba(14, 14, 12, 0.12)" },
  // Filled ticks in a soft gray, never black; the pink mark stays the one accent.
  tickOn: { backgroundColor: "#8C8B84" },
  // Where the previous period ended: a taller pink bar with a light halo, no dark edge.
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
  mixWrap: { display: "flex", alignItems: "center" },
  // One pill split into the parts' shares, darkest first.
  mix: { display: "flex", gap: 2, width: "100%", height: 8, borderRadius: 4, overflow: "hidden" },
  seg: { minWidth: 3, height: "100%" },
  part: (grow: number, color: string) => ({ flexGrow: grow, backgroundColor: color }),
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

/** Six across on desktop and three across between 861 and 1180, or fewer when there are fewer numbers; none on the phone, where the tiles flow sideways. */
const cols = stylex.create({
  c1: { gridTemplateColumns: { default: "repeat(1, minmax(0, 1fr))", [MID]: "repeat(1, minmax(0, 1fr))", [PHONE]: "none" } },
  c2: { gridTemplateColumns: { default: "repeat(2, minmax(0, 1fr))", [MID]: "repeat(2, minmax(0, 1fr))", [PHONE]: "none" } },
  c3: { gridTemplateColumns: { default: "repeat(3, minmax(0, 1fr))", [MID]: "repeat(3, minmax(0, 1fr))", [PHONE]: "none" } },
  c4: { gridTemplateColumns: { default: "repeat(4, minmax(0, 1fr))", [MID]: "repeat(3, minmax(0, 1fr))", [PHONE]: "none" } },
  c5: { gridTemplateColumns: { default: "repeat(5, minmax(0, 1fr))", [MID]: "repeat(3, minmax(0, 1fr))", [PHONE]: "none" } },
  c6: { gridTemplateColumns: { default: "repeat(6, minmax(0, 1fr))", [MID]: "repeat(3, minmax(0, 1fr))", [PHONE]: "none" } },
})
