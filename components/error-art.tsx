"use client"

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react"
import * as stylex from "@stylexjs/stylex"

import { DAMPING, STIFFNESS } from "./flying-hover"
import { RED } from "./logo"
import grids from "./logo-grids.json"

/**
 * The picture on the 404 and error pages: Kaaru's own K, built from the same grid and tile recipe
 * as KaaruMark, with its red tiles (the swapped-in piece) as the one part that moves. Kaaru pages
 * are built by swapping parts in, so a 404 is a socket with no part for it (dashed: nothing was
 * ever there), and an error is a part that exists but slipped out of its socket (solid sockets,
 * the piece two cells down). The page's one way back is what puts the piece in: the best match
 * seats it, Try again seats it, and a retry that fails lets it slip out again.
 *
 * The piece moves only in whole cells, straight up and down, and never tilts, so even broken
 * every tile sits on the grid; tilted tiles read as confetti. At rest nothing moves, because
 * motion on an error page reads as loading. The headings say what happened, so the drawing is
 * hidden from assistive tech and takes no pointer, tap or focus.
 */

const GRID = grids.large
/** One cell, in SVG user units. CSS px inside the SVG are user units too, so poses move whole cells at both sizes. */
const PITCH = 16
// Rounded once, so the markup prints clean numbers and the server and browser print the same ones.
const round = (n: number) => Math.round(n * 1000) / 1000
const TILE = round(PITCH * 0.8)
const INSET = round((PITCH - TILE) / 2)
const RX = round(TILE * 0.22)
const WIDTH = GRID[0].length * PITCH

const CELLS = GRID.flatMap((row, y) => [...row].map((c, x) => ({ c, key: `${x}-${y}`, x: x * PITCH, y: y * PITCH })))
const TILES = CELLS.filter((cell) => cell.c !== "R")
/** Where the red tiles go in the logo: the sockets, and the piece's home. */
const SLOTS = CELLS.filter((cell) => cell.c === "R")

/** A socket's line sits inside the tile it stands for, half a line in, with concentric corners. */
const RING = { inset: round(INSET + 0.5), size: round(TILE - 1), rx: round(RX - 0.5) }
// Eight dashes per socket, one centered on each corner and each side, so the dash reads as a
// pattern at both sizes instead of breaking wherever the outline happens to start.
const RING_SIDE = RING.size - 2 * RING.rx
const DASH = (4 * RING_SIDE + 2 * Math.PI * RING.rx) / 16
const DASH_ARRAY = `${round(DASH)} ${round(DASH)}`
const DASH_OFFSET = round(((((DASH - RING_SIDE) / 2) % (2 * DASH)) + 2 * DASH) % (2 * DASH))

/**
 * A spring's travel from 0 to 1 as a CSS linear() curve and its length, so a plain CSS transition
 * moves the piece with the flying hover's own physics instead of a lookalike curve. Stepped the
 * way flying-hover.tsx steps its springs, using arithmetic and toFixed only, so the server and
 * every browser print the same string.
 */
function springCurve(stiffness: number, damping: number) {
  const dt = 0.001
  let x = 0
  let v = 0
  const xs = [0]
  while (xs.length < 2000) {
    v += (stiffness * (1 - x) - damping * v) * dt
    x += v * dt
    xs.push(x)
    if (Math.abs(1 - x) < 0.002 && Math.abs(v) < 0.05) break
  }
  const ms = Math.ceil((xs.length - 1) / 10) * 10
  const stops = Math.round(ms / 20)
  const points = Array.from({ length: stops + 1 }, (_, i) =>
    i === 0 ? 0 : i === stops ? 1 : Number(xs[Math.min(xs.length - 1, Math.round((i * ms) / stops))].toFixed(3)),
  )
  return { ms, curve: `linear(${points.join(", ")})` }
}

/** Flights between cells: the flying hover's spring as it is (about 340ms, under 1% overshoot). */
const FLY = springCurve(STIFFNESS, DAMPING)
/** Seating: the same stiffness, damped less, so the piece overshoots about 2px and settles. That is the click. */
const SEAT = springCurve(STIFFNESS, DAMPING * 0.8)

// Handed to the style rules as custom properties: StyleX rules are fixed at build time, and these
// come from the hover's constants, so retuning the hover retunes the piece.
const PHYSICS = {
  "--k-art-fly": FLY.curve,
  "--k-art-fly-ms": `${FLY.ms}ms`,
  "--k-art-seat": SEAT.curve,
  "--k-art-seat-ms": `${SEAT.ms}ms`,
} as CSSProperties

/** The 404: no piece yet (away), the closest match (near, one cell short), a sure match (home). */
export type MissingPose = "away" | "near" | "home"
/** The error: slipped two cells (out), Try again pointed at (near), seated or retrying (home). */
export type BrokenPose = "out" | "near" | "home"

type Props = (
  | { variant: "missing"; pose: MissingPose }
  | { variant: "broken"; pose: BrokenPose }
) & {
  /** False changes cells without flying, for a piece that is shown rather than reached for. */
  travel?: boolean
}

export function ErrorArt({ variant, pose, travel = true }: Props) {
  const missing = variant === "missing"
  // The box holds every visible pose: one cell under the K for a near miss on the 404, two for
  // the slipped piece on the error, so nothing below the drawing ever moves.
  const height = (GRID.length + (missing ? 1 : 2)) * PITCH
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${height}`}
      width={WIDTH}
      height={height}
      aria-hidden
      focusable="false"
      {...stylex.props(styles.art, missing ? styles.missing : styles.broken)}
      style={PHYSICS}
    >
      {TILES.map((t) => (
        <rect
          key={t.key}
          x={round(t.x + INSET)}
          y={round(t.y + INSET)}
          width={TILE}
          height={TILE}
          rx={RX}
          fill="currentColor"
          fillOpacity={t.c === "." ? 0.1 : 1}
        />
      ))}
      {SLOTS.map((s) => (
        <rect
          key={s.key}
          x={round(s.x + RING.inset)}
          y={round(s.y + RING.inset)}
          width={RING.size}
          height={RING.size}
          rx={RING.rx}
          fill="none"
          strokeDasharray={missing ? DASH_ARRAY : undefined}
          strokeDashoffset={missing ? DASH_OFFSET : undefined}
          {...stylex.props(styles.socket)}
        />
      ))}
      <g {...stylex.props(styles.piece, styles[pose], !travel && (pose === "away" ? styles.fadeAway : styles.fade))}>
        {SLOTS.map((s) => (
          <rect key={s.key} x={round(s.x + INSET)} y={round(s.y + INSET)} width={TILE} height={TILE} rx={RX} fill={RED} />
        ))}
      </g>
    </svg>
  )
}

const HOVER = "(hover: hover)"
const subscribeHover = (onChange: () => void) => {
  const query = window.matchMedia(HOVER)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}
const canHover = () => window.matchMedia(HOVER).matches
// The server can't tell. A match only exists after mount, so this guess never decides a pose.
const assumeHover = () => true

/** Keyboard focus only: a click focuses a link or button too, and the pointer handlers have that. */
function keyboardFocus(el: Element) {
  try {
    return el.matches(":focus-visible")
  } catch {
    return true
  }
}

type Match = { href: string; sure: boolean } | null | undefined

/**
 * The 404's piece. Nothing is red until there is an answer, and only the best match brings it.
 * Hovering or keyboard-focusing the card flies the piece up: a sure match seats it with the click,
 * the closest match stops one cell short and never clicks, the same thing the card's label says.
 * With no match, or while suggestions load or if they fail, the sockets stay empty and the Search
 * button leaves them alone: the mark never fakes a fit. A phone has no hover and its tap leaves
 * the page, so there the piece fades into its place as the card arrives, without a flight.
 */
export function useMatchArt(match: Match) {
  const hover = useSyncExternalStore(subscribeHover, canHover, assumeHover)
  // Which card is engaged and how; a different best match starts disengaged.
  const [engaged, setEngaged] = useState<{ href: string; hover: boolean; focus: boolean } | null>(null)
  const on = !!match && engaged?.href === match.href && (engaged.hover || engaged.focus)
  const fit: MissingPose = match ? (match.sure ? "home" : "near") : "away"
  const pose: MissingPose = on || !hover ? fit : "away"

  const set = (key: "hover" | "focus", value: boolean) => {
    if (!match) return
    const href = match.href
    setEngaged((prev) => {
      const base = prev?.href === href ? prev : { href, hover: false, focus: false }
      return key === "hover" ? { ...base, hover: value } : { ...base, focus: value }
    })
  }

  return {
    pose,
    travel: hover,
    bind: {
      onPointerEnter: () => set("hover", true),
      onPointerLeave: () => set("hover", false),
      onFocus: (e: FocusEvent<HTMLElement>) => {
        if (keyboardFocus(e.currentTarget)) set("focus", true)
      },
      onBlur: () => set("focus", false),
    },
  }
}

/**
 * The error's piece. At rest it sits two cells out. Pointing at or keyboard-focusing Try again
 * lifts it one cell, a preview of the button's job; pressing seats it at once, and it stays
 * seated while the retry runs. If the page comes back, this view goes and the piece with it. If
 * not, React mounts the boundary's fallback afresh, and the view knows it as `again`: that view
 * starts seated, holds for one seat's length, then lets the piece slip out. Without this a failed
 * retry redraws the same page and the button looks dead; now the person sees it try and fall out.
 */
export function useRetryArt({ again, pending }: { again: boolean; pending: boolean }) {
  const [cue, setCue] = useState({ hover: false, focus: false, press: false })
  const [holding, setHolding] = useState(again)
  // A retry that ends with this same view still mounted failed too, just without a remount.
  const [wasPending, setWasPending] = useState(pending)
  if (pending !== wasPending) {
    setWasPending(pending)
    if (!pending) {
      setHolding(true)
      setCue((c) => ({ ...c, press: false }))
    }
  }

  useEffect(() => {
    if (!holding) return
    const timer = window.setTimeout(() => setHolding(false), SEAT.ms)
    return () => window.clearTimeout(timer)
  }, [holding])

  const pose: BrokenPose = pending || holding || cue.press ? "home" : cue.hover || cue.focus ? "near" : "out"
  const set = (next: Partial<typeof cue>) => setCue((c) => ({ ...c, ...next }))

  return {
    pose,
    bind: {
      onPointerEnter: () => set({ hover: true }),
      // Leaving with a button still down means no click is coming, so the piece goes back. A finger
      // leaves only after lifting, with its click still to come, so that keeps the seat.
      onPointerLeave: (e: PointerEvent<HTMLElement>) => set(e.buttons ? { hover: false, press: false } : { hover: false }),
      onPointerCancel: () => set({ press: false }),
      // A context menu (or Control-click on a Mac) takes the press, and no click follows.
      onContextMenu: () => set({ press: false }),
      // The seat starts the moment a finger or button goes down; the retry itself waits for the click.
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        if (e.button === 0 && !e.ctrlKey) set({ press: true })
      },
      onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
        if ((e.key === "Enter" || e.key === " ") && !e.repeat) set({ press: true })
      },
      onFocus: (e: FocusEvent<HTMLElement>) => {
        if (keyboardFocus(e.currentTarget)) set({ focus: true })
      },
      onBlur: () => set({ focus: false, press: false }),
    },
  }
}

// 84px on phones and on short windows, so the card or Try again stays in the first view.
const SMALL = "@media (max-width: 639px), (max-height: 720px)"
const REDUCE = "@media (prefers-reduced-motion: reduce)"
const LINEAR = "@supports (transition-timing-function: linear(0, 1))"

const styles = stylex.create({
  art: {
    display: "block",
    flexShrink: 0,
    overflow: "visible",
    pointerEvents: "none",
    color: "var(--k-text)",
    width: { default: 112, [SMALL]: 84 },
    // Pulled left by the tile inset, so the K's stem lines up with the heading below it.
    marginLeft: { default: -1.6, [SMALL]: -1.2 },
  },
  // Gaps are measured from the K itself; the reserved row or two under it is part of the gap.
  missing: { height: { default: 128, [SMALL]: 96 }, marginBottom: { default: 16, [SMALL]: 12 } },
  broken: { height: { default: 144, [SMALL]: 108 }, marginBottom: { default: 28, [SMALL]: 20 } },
  // Neutral, never ink and never red: a socket is a place, not a state. Muted gray at half strength
  // reads in both themes without competing with the K. One screen pixel at both sizes.
  socket: {
    fill: "none",
    stroke: "var(--k-muted)",
    strokeOpacity: 0.5,
    strokeWidth: { default: "1px", [SMALL]: "1.3333px" },
  },
  // Travel on the hover's spring (browsers without linear() get the hover's fade curve); opacity
  // fades on its own short clock. With reduced motion the piece changes cells in one jump.
  piece: {
    transitionProperty: "transform, opacity",
    transitionDuration: { default: "var(--k-art-fly-ms), 120ms", [REDUCE]: "0s, 120ms" },
    transitionTimingFunction: { default: "cubic-bezier(0.2, 0.9, 0.3, 1), ease-out", [LINEAR]: "var(--k-art-fly), ease-out" },
    transitionDelay: "0s, 0s",
  },
  // Parked two cells down, unseen. It fades faster than it falls; with reduced motion it fades
  // first and changes cells after, so it never shows below the mark.
  away: {
    transform: "translateY(32px)",
    opacity: 0,
    transitionDuration: { default: "var(--k-art-fly-ms), 160ms", [REDUCE]: "0s, 160ms" },
    transitionDelay: { default: "0s, 0s", [REDUCE]: "160ms, 0s" },
  },
  out: { transform: "translateY(32px)" },
  near: { transform: "translateY(16px)" },
  home: {
    transform: "translateY(0px)",
    transitionDuration: { default: "var(--k-art-seat-ms), 120ms", [REDUCE]: "0s, 120ms" },
    transitionTimingFunction: { default: "cubic-bezier(0.2, 0.9, 0.3, 1), ease-out", [LINEAR]: "var(--k-art-seat), ease-out" },
  },
  fade: { transitionDuration: "0s, 120ms", transitionDelay: "0s, 0s" },
  fadeAway: { transitionDuration: "0s, 160ms", transitionDelay: "160ms, 0s" },
})
