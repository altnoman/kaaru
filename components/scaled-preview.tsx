"use client"

import { useLayoutEffect, useRef, useState, type ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"

type Props = {
  /** Natural size the child renders at. */
  width: number
  height: number
  /** Fixed box height; the child scales to fit both ways. Omit to follow the width. */
  boxHeight?: number
  /** Box height as a share of its width (0.625 is 16:10); the child scales to fit both ways. */
  aspect?: number
  padding?: number
  children: ReactNode
}

/** Renders a child at its natural size and scales it down to fit the box. */
export function ScaledPreview({ width, height, boxHeight, aspect, padding = 0, children }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState<number | null>(null)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => setBox(entry.contentRect.width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const fixedH = boxHeight ?? (aspect && box !== null ? box * aspect : undefined)
  const availW = (box ?? width) - padding * 2
  const availH = fixedH ? fixedH - padding * 2 : Infinity
  const scale = Math.max(0, Math.min(1, availW / width, availH / height))
  const outerH = fixedH ?? height * scale + padding * 2
  const left = ((box ?? width) - width * scale) / 2
  const top = (outerH - height * scale) / 2

  return (
    <div
      ref={ref}
      // globals.css resets scroll margins inside previews, so a component's own scrollIntoView
      // behaves as it does on its own, not with the page's sticky-bar clearance.
      data-preview=""
      {...stylex.props(styles.outer)}
      style={aspect && !boxHeight ? { aspectRatio: `1 / ${aspect}` } : { height: outerH }}
    >
      <div
        {...stylex.props(styles.inner)}
        style={{ width, height, transform: `translate(${left}px, ${top}px) scale(${scale})`, opacity: box === null ? 0 : 1 }}
      >
        {children}
      </div>
    </div>
  )
}

const styles = stylex.create({
  outer: { position: "relative", width: "100%", overflow: "hidden" },
  inner: { position: "absolute", top: 0, left: 0, transformOrigin: "0 0", transitionProperty: "opacity", transitionDuration: "160ms" },
})
