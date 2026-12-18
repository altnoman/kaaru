"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"

// A progressive blur from stacked strips, each narrower and a little stronger toward the edge.
// Strips, not masks: some browsers ignore a mask on a backdrop blur and blur the whole box.
const LAYERS = [
  { blur: 0.5, width: 44 },
  { blur: 1, width: 34 },
  { blur: 2, width: 24 },
  { blur: 3.5, width: 14 },
] as const

/**
 * A sideways-scrolling row whose cut-off ends soften with a progressive blur, so a pill that runs
 * off either side reads as "more this way". Each edge shows only while there is more to scroll to.
 */
export function EdgeScroll({ children, label, role }: { children: ReactNode; label?: string; role?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState({ start: false, end: false })

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => {
      const start = el.scrollLeft > 1
      const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
      setEdges((e) => (e.start === start && e.end === end ? e : { start, end }))
    }
    check()
    el.addEventListener("scroll", check, { passive: true })
    const ro = new ResizeObserver(check)
    ro.observe(el)
    for (const c of el.children) ro.observe(c)
    return () => {
      el.removeEventListener("scroll", check)
      ro.disconnect()
    }
  })

  return (
    <div {...stylex.props(styles.wrap)}>
      <div ref={ref} role={role} aria-label={label} {...stylex.props(styles.row)}>
        {children}
      </div>
      {(["start", "end"] as const).map((side) => (
        <div key={side} aria-hidden {...stylex.props(styles.edge, side === "start" ? styles.left : styles.right, edges[side] && styles.shown)}>
          {LAYERS.map((l) => (
            <span key={l.blur} {...stylex.props(styles.layer, side === "start" ? styles.layerLeft : styles.layerRight, styles.blur(l.blur, l.width))} />
          ))}
          <span {...stylex.props(styles.fade, side === "start" ? styles.fadeLeft : styles.fadeRight)} />
        </div>
      ))}
    </div>
  )
}

const styles = stylex.create({
  wrap: { position: "relative", flex: "1 1 auto", minWidth: 0 },
  row: {
    display: "flex",
    gap: 6,
    overflowX: "auto",
    overscrollBehaviorX: "contain",
    scrollbarWidth: "none",
    // Room for focus rings, given back with the negative margin.
    padding: 3,
    margin: -3,
  },
  edge: {
    position: "absolute",
    top: -3,
    bottom: -3,
    width: 44,
    pointerEvents: "none",
    opacity: 0,
    transitionProperty: "opacity",
    transitionDuration: "160ms",
  },
  shown: { opacity: 1 },
  left: { left: -3 },
  right: { right: -3 },
  layer: { position: "absolute", top: 0, bottom: 0 },
  layerLeft: { left: 0 },
  layerRight: { right: 0 },
  blur: (px: number, width: number) => ({
    width,
    backdropFilter: `blur(${px}px)`,
    WebkitBackdropFilter: `blur(${px}px)`,
  }),
  // A wash of the sheet's own color over the outer half, so the last pixels settle into the surface.
  fade: { position: "absolute", inset: 0 },
  fadeLeft: { backgroundImage: "linear-gradient(to left, transparent 30%, var(--k-canvas))" },
  fadeRight: { backgroundImage: "linear-gradient(to right, transparent 30%, var(--k-canvas))" },
})
