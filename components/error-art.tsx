"use client"

import { useEffect, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react"
import * as stylex from "@stylexjs/stylex"

import { DAMPING, STIFFNESS } from "./flying-hover"
import { GlassArt } from "./glass-art"

/**
 * The picture on the 404 and error pages, in the glass style: a jigsaw puzzle. A glass sheet lies
 * over a dark board with one piece-shaped socket cut through it. Kaaru pages are built by fitting
 * parts in, so a 404 is a socket with no piece for it, and an error is the piece slipped out of
 * its socket, lying tilted below it. The page's one way back is what puts the piece in: the best
 * match seats it, Try again seats it, and a retry that fails lets it slip out again.
 *
 * The piece moves only when the page does something (an answer arrives, a button is pressed),
 * never on hover, and with reduced motion it changes place in one step. At rest nothing moves,
 * because motion on an error page reads as loading. The headings say what happened, so the
 * drawing is hidden from assistive tech and takes no pointer, tap or focus.
 */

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

/** Flights: the flying hover's spring as it is (about 340ms, under 1% overshoot). */
const FLY = springCurve(STIFFNESS, DAMPING)
/** Seating: the same stiffness, damped less, so the piece overshoots a little and settles. That is the click. */
const SEAT = springCurve(STIFFNESS, DAMPING * 0.8)

// Handed to GlassArt's piece as custom properties, so retuning the hover retunes the piece.
const physics = (spring: { ms: number; curve: string }) =>
  ({ "--k-glass-move": spring.curve, "--k-glass-move-ms": `${spring.ms}ms` }) as CSSProperties

/** The 404: no piece yet (away), the closest match (near, short of the socket), a sure match (home). */
export type MissingPose = "away" | "near" | "home"
/** The error: slipped out (out), part way back (near), seated or retrying (home). */
export type BrokenPose = "out" | "near" | "home"

type Props = (
  | { variant: "missing"; pose: MissingPose }
  | { variant: "broken"; pose: BrokenPose }
) & {
  /** False changes poses without flying, for a piece that is shown rather than reached for. */
  travel?: boolean
}

export function ErrorArt({ variant, pose, travel = true }: Props) {
  const missing = variant === "missing"
  return (
    <GlassArt
      name={variant}
      pose={pose}
      travel={travel}
      {...stylex.props(missing ? styles.missing : styles.broken)}
      style={physics(pose === "home" ? SEAT : FLY)}
    />
  )
}

type Match = { href: string; sure: boolean } | null | undefined

/**
 * The 404's piece. Nothing fills the socket until there is an answer, and only the best match
 * brings it: a sure match seats it, the closest match stops short of the socket, the same thing
 * the card's label says. With no match, or while suggestions load or if they fail, the socket
 * stays empty: the picture never fakes a fit. The piece arrives with the answer, not on hover.
 */
export function useMatchArt(match: Match) {
  const pose: MissingPose = match ? (match.sure ? "home" : "near") : "away"
  return { pose, travel: true, bind: {} }
}

/**
 * The error's piece. At rest it lies out of its socket. Pressing Try again seats it at once, and
 * it stays seated while the retry runs. If the page comes back, this view goes and the piece with
 * it. If not, React mounts the boundary's fallback afresh, and the view knows it as `again`: that
 * view starts seated, holds for one seat's length, then lets the piece slip out. Without this a
 * failed retry redraws the same page and the button looks dead; now the person sees it try and
 * fall out. Pointing at the button moves nothing.
 */
export function useRetryArt({ again, pending }: { again: boolean; pending: boolean }) {
  const [press, setPress] = useState(false)
  const [holding, setHolding] = useState(again)
  // A retry that ends with this same view still mounted failed too, just without a remount.
  const [wasPending, setWasPending] = useState(pending)
  if (pending !== wasPending) {
    setWasPending(pending)
    if (!pending) {
      setHolding(true)
      setPress(false)
    }
  }

  useEffect(() => {
    if (!holding) return
    const timer = window.setTimeout(() => setHolding(false), SEAT.ms)
    return () => window.clearTimeout(timer)
  }, [holding])

  const pose: BrokenPose = pending || holding || press ? "home" : "out"

  return {
    pose,
    bind: {
      // Leaving with a button still down means no click is coming, so the piece goes back. A finger
      // leaves only after lifting, with its click still to come, so that keeps the seat.
      onPointerLeave: (e: PointerEvent<HTMLElement>) => {
        if (e.buttons) setPress(false)
      },
      onPointerCancel: () => setPress(false),
      // A context menu (or Control-click on a Mac) takes the press, and no click follows.
      onContextMenu: () => setPress(false),
      // The seat starts the moment a finger or button goes down; the retry itself waits for the click.
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        if (e.button === 0 && !e.ctrlKey) setPress(true)
      },
      onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
        if ((e.key === "Enter" || e.key === " ") && !e.repeat) setPress(true)
      },
      onBlur: () => setPress(false),
    },
  }
}

// Smaller on phones and on short windows, so the card or Try again stays in the first view.
const SMALL = "@media (max-width: 639px), (max-height: 720px)"

const styles = stylex.create({
  // The puzzle starts 1.5 of its 24 units into the canvas: pulled left by that, it lines up with
  // the heading below it.
  missing: {
    width: { default: 128, [SMALL]: 96 },
    height: { default: 128, [SMALL]: 96 },
    marginLeft: { default: -8, [SMALL]: -6 },
    marginBottom: { default: 16, [SMALL]: 12 },
  },
  // A size up, so the slipped piece has its room inside the same space the old picture took.
  broken: {
    width: { default: 144, [SMALL]: 108 },
    height: { default: 144, [SMALL]: 108 },
    marginLeft: { default: -9, [SMALL]: -6.75 },
    marginBottom: { default: 24, [SMALL]: 18 },
  },
})
