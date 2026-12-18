import { useId, type CSSProperties } from "react"
import * as stylex from "@stylexjs/stylex"

import { GLASS_SHAPES, type GlassName, type GlassShape } from "./glass-art-shapes"

export type { GlassName } from "./glass-art-shapes"

/**
 * Kaaru's page illustrations, in the glass style: flat chunky shapes, a dark one behind (a
 * vertical gradient), frosted glass in front at 60% with the dark blurred through it, a thin white
 * rim inside the glass's top that fades out a little past halfway down, soft continuous corners,
 * and no outline, color, shine, shadow or hover motion. Each object is a real thing reduced to two
 * or three silhouettes; the shapes come from scripts/glass-art.py (components/glass-art-shapes.ts).
 *
 * The colors are the --k-glass-* tokens in globals.css: the recipe in light, and a set tuned for
 * the black canvas in dark, so one drawing serves both themes.
 *
 * Layer order, the same as the icons it is modeled on:
 * 1. dark and ring shapes, with the glass cut out of them;
 * 2. inside the glass: the dark and seen shapes blurred, then the glass, then the rim;
 * 3. front shapes; 4. labels (a dark base under a glass fill);
 * 5. the piece, if the object has one: a glass part that moves between poses, drawn on the page's
 *    own background with the dark blurred through it wherever it is.
 *
 * Decorative only: the words around it say what it means.
 */

type Props = {
  name: GlassName
  /** Height in px; the width follows the canvas (24 or 48 wide, 24 tall). Leave it out to size it in CSS. */
  size?: number
  className?: string
  style?: CSSProperties
  /** For an object with a moving piece: which pose it is in. Defaults to the object's resting pose. */
  pose?: string
  /** False changes poses without travel (the piece fades instead of flying). */
  travel?: boolean
}

const fmt = (n: number) => String(Math.round(n * 1000) / 1000)

export function GlassArt({ name, size, className, style, pose, travel = true }: Props) {
  const raw = useId()
  // Only letters, digits, - and _: safe inside url(#…) in every browser.
  const id = `g${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`
  const o: GlassShape = GLASS_SHAPES[name]
  const { dark = [], ring = [], seen = [], glass = [], front = [], label = [] } = o
  const w = o.w
  const box = { x: -10, y: -10, width: w + 20, height: 44 }
  const url = (part: string) => `url(#${id}-${part})`
  const fill = (d: string, i: number) => <path key={i} d={d} fill={url("dark")} fillRule="evenodd" />

  const piece = o.piece
  const at = piece ? piece.poses[pose ?? piece.rest] ?? piece.poses[piece.rest] : null
  const sx = stylex.props(styles.art)

  return (
    <svg
      viewBox={`0 0 ${w} 24`}
      width={size ? fmt((size * w) / 24) : undefined}
      height={size}
      aria-hidden
      focusable="false"
      className={[sx.className, className].filter(Boolean).join(" ")}
      style={style}
    >
      <defs>
        <linearGradient id={`${id}-dark`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="currentColor" {...stylex.props(styles.darkTop)} />
          <stop offset="1" stopColor="currentColor" {...stylex.props(styles.darkBottom)} />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity="0.6" {...stylex.props(styles.glassTop)} />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.6" {...stylex.props(styles.glassBottom)} />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="currentColor" {...stylex.props(styles.rim)} />
          <stop offset="0.58" stopColor="currentColor" stopOpacity="0" {...stylex.props(styles.rim)} />
        </linearGradient>
        <filter id={`${id}-blur`} filterUnits="userSpaceOnUse" {...box}>
          <feGaussianBlur stdDeviation="2" />
        </filter>
        <mask id={`${id}-cut`} maskUnits="userSpaceOnUse" {...box}>
          <rect {...box} fill="#fff" />
          {glass.map((d, i) => (
            <path key={i} d={d} fill="#000" fillRule="evenodd" />
          ))}
        </mask>
        <clipPath id={`${id}-in`}>
          {glass.map((d, i) => (
            <path key={i} d={d} clipRule="evenodd" />
          ))}
        </clipPath>
        {piece ? (
          <clipPath id={`${id}-piece`}>
            <path d={piece.d} />
          </clipPath>
        ) : null}
      </defs>

      <g mask={url("cut")}>
        {dark.map(fill)}
        {ring.map(fill)}
      </g>
      {glass.length ? (
        <g clipPath={url("in")}>
          <g filter={url("blur")}>
            {dark.map(fill)}
            {seen.map(fill)}
          </g>
          {glass.map((d, i) => (
            <g key={i}>
              <path d={d} fill={url("glass")} fillRule="evenodd" />
              <path d={d} fill="none" stroke={url("rim")} strokeWidth="1.5" />
            </g>
          ))}
        </g>
      ) : null}
      {front.map(fill)}
      {label.map((d, i) => (
        <g key={i}>
          <path d={d} fillRule="evenodd" {...stylex.props(styles.labelBase)} />
          <path d={d} fill={url("glass")} fillRule="evenodd" />
        </g>
      ))}

      {piece && at ? (
        // The piece moves; what shows through it must not. The inner group undoes the outer
        // group's move with the same timing, so the blurred dark stays put while the piece travels.
        <g
          {...stylex.props(
            styles.move,
            styles.piece,
            !travel && styles.still,
            !at[3] && styles.hidden,
            styles.pose(motion(at), `${fmt(piece.origin[0])}px ${fmt(piece.origin[1])}px`),
          )}
        >
          <g clipPath={url("piece")}>
            <rect {...box} {...stylex.props(styles.backdrop)} />
            <g
              {...stylex.props(
                styles.move,
                !travel && styles.still,
                !at[3] && styles.hiddenInner,
                styles.pose(undo(at), `${fmt(piece.origin[0])}px ${fmt(piece.origin[1])}px`),
              )}
            >
              <g filter={url("blur")}>{dark.map(fill)}</g>
            </g>
            <path d={piece.d} fill={url("glass")} />
            <path d={piece.d} fill="none" stroke={url("rim")} strokeWidth="1.5" />
          </g>
        </g>
      ) : null}
    </svg>
  )
}

/** A pose as a CSS transform: travel, then turn about the piece's own center. */
function motion(at: readonly number[]) {
  return `translate(${fmt(at[0])}px, ${fmt(at[1])}px) rotate(${fmt(at[2])}deg)`
}
/** Its exact inverse, written so both lists interpolate in step and cancel at every frame. */
function undo(at: readonly number[]) {
  return `rotate(${fmt(-at[2])}deg) translate(${fmt(-at[0])}px, ${fmt(-at[1])}px)`
}

const REDUCE = "@media (prefers-reduced-motion: reduce)"
const LINEAR = "@supports (transition-timing-function: linear(0, 1))"
// A host can hand in its own spring as --k-glass-move (a linear() curve) and --k-glass-move-ms.
const EASE = "cubic-bezier(0.2, 0.9, 0.3, 1)"

const styles = stylex.create({
  art: { display: "block", flexShrink: 0, overflow: "visible", pointerEvents: "none" },
  darkTop: { color: "var(--k-glass-dark-top)" },
  darkBottom: { color: "var(--k-glass-dark-bottom)" },
  glassTop: { color: "var(--k-glass-top)" },
  glassBottom: { color: "var(--k-glass-bottom)" },
  rim: { color: "var(--k-glass-rim)" },
  labelBase: { fill: "var(--k-glass-label)" },
  // The piece is drawn on the page's own background, so the sharp dark under it never shows.
  backdrop: { fill: "var(--k-glass-backdrop, var(--k-canvas))" },
  // In SVG, CSS px are user units, so the poses move in the drawing's own grid at any size.
  pose: (transform: string, origin: string) => ({ transform, transformOrigin: origin }),
  move: {
    transformBox: "view-box",
    transitionProperty: "transform",
    transitionDuration: { default: "var(--k-glass-move-ms, 340ms)", [REDUCE]: "0s" },
    transitionTimingFunction: { default: EASE, [LINEAR]: `var(--k-glass-move, ${EASE})` },
  },
  // The outer group also fades; a piece with nowhere to be is faded out where it waits.
  piece: {
    transitionProperty: "transform, opacity",
    transitionDuration: { default: "var(--k-glass-move-ms, 340ms), 160ms", [REDUCE]: "0s, 160ms" },
    transitionTimingFunction: { default: `${EASE}, ease-out`, [LINEAR]: `var(--k-glass-move, ${EASE}), ease-out` },
  },
  still: { transitionDuration: "0s, 160ms" },
  // With reduced motion, a piece leaving fades first and changes place after, so it never jumps
  // while still showing.
  hidden: { opacity: 0, transitionDelay: { default: "0s, 0s", [REDUCE]: "160ms, 0s" } },
  hiddenInner: { transitionDelay: { default: "0s", [REDUCE]: "160ms" } },
})
