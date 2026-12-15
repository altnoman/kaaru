"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import type { RangeSliderProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"

/**
 * A trim bar, as in an audio editor: one hairline tick per bucket drawn to its value, two finer ticks
 * easing between buckets so the strip reads as a dense waveform, and the kept stretch drawn as a
 * pink-to-orchid track between two white knobs with orchid centers. Ticks and knobs share the slider's
 * own geometry, so each knob lands on its bucket.
 */
export function RangeSlider({
  values,
  labels,
  from,
  to,
  onChange,
  startLabel = "Window start",
  endLabel = "Window end",
}: RangeSliderProps) {
  const n = values.length
  const last = Math.max(0, n - 1)

  // The slider keeps its own window and takes the caller's whenever `from`, `to` or the bucket count change.
  const given = `${n}|${from ?? ""}|${to ?? ""}`
  const [win, setWin] = useState<[number, number]>([from ?? 0, to ?? last])
  const [seen, setSeen] = useState(given)
  if (seen !== given) {
    setSeen(given)
    setWin([from ?? 0, to ?? last])
  }
  const a = Math.max(0, Math.min(win[0], last))
  const b = Math.max(0, Math.min(win[1], last))
  const move = (next: [number, number]) => {
    setWin(next)
    onChange?.(next[0], next[1])
  }

  const all = values.map((v) => Math.max(0, v))
  const allMax = Math.max(1, ...all)
  const span = Math.max(1, n - 1)

  if (n < 3) return null

  return (
    <div {...stylex.props(s.brush)}>
      <div aria-hidden {...stylex.props(s.ticksRow)}>
        {all.flatMap((v, k) => {
          const day = <span key={k} {...stylex.props(s.tickMark, s.h((v / allMax) * 100), k >= a && k <= b && s.tickIn)} />
          if (k === n - 1) return [day]
          const next = all[k + 1]
          const inside = k >= a && k + 1 <= b
          return [
            day,
            ...[1, 2].map((t) => (
              <span key={`${k}-${t}`} {...stylex.props(s.tickFine, s.h(((v + ((next - v) * t) / 3) / allMax) * 82), inside && s.tickFineIn)} />
            )),
          ]
        })}
      </div>
      <span aria-hidden {...stylex.props(s.track)} />
      <span aria-hidden {...stylex.props(s.kept, s.keptAt(a / span, b / span))} />
      <span aria-hidden {...stylex.props(s.knob, s.knobAt(a / span))} />
      <span aria-hidden {...stylex.props(s.knob, s.knobAt(b / span))} />
      <input
        type="range"
        aria-label={startLabel}
        aria-valuetext={labels?.[a]}
        min={0}
        max={last}
        value={a}
        onChange={(e) => move([Math.min(Number(e.target.value), b - 1), b])}
        {...stylex.props(s.range)}
      />
      <input
        type="range"
        aria-label={endLabel}
        aria-valuetext={labels?.[b]}
        min={0}
        max={last}
        value={b}
        onChange={(e) => move([a, Math.max(Number(e.target.value), a + 1)])}
        {...stylex.props(s.range)}
      />
    </div>
  )
}

const s = stylex.create({
  brush: { position: "relative", boxSizing: "border-box", width: "100%", minWidth: 0, height: { default: 40, [PHONE]: 48 } },
  // Ticks sit on the same 8px-inset line the slider thumbs travel, so each knob lands on its bucket.
  ticksRow: {
    position: "absolute",
    left: 8,
    right: 8,
    top: 2,
    bottom: 16,
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  h: (pct: number) => ({ height: `${Math.max(3, pct)}%` }),
  tickMark: {
    width: 2,
    borderRadius: 1,
    backgroundColor: "#E2E1DA",
    transitionProperty: "background-color",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
  },
  tickIn: { backgroundColor: "#8C8B84" },
  tickFine: { width: 1, borderRadius: 1, backgroundColor: "#E2E1DA" },
  tickFineIn: { backgroundColor: "#C9C8C0" },
  track: { position: "absolute", left: 8, right: 8, bottom: 6, height: 2, borderRadius: 2, backgroundColor: "#E2E1DA" },
  kept: {
    position: "absolute",
    bottom: 5,
    height: 4,
    borderRadius: 2,
    backgroundImage: "linear-gradient(90deg, #F48ACB 0%, #B98AF7 100%)",
  },
  keptAt: (from: number, to: number) => ({ left: `calc(8px + ${from} * (100% - 16px))`, width: `calc(${to - from} * (100% - 16px))` }),
  knob: {
    position: "absolute",
    boxSizing: "border-box",
    bottom: 0,
    width: 14,
    height: 14,
    marginLeft: -7,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#C9C8C0",
    backgroundImage: "radial-gradient(circle, #A673EE 0 2.5px, transparent 3px)",
    pointerEvents: "none",
  },
  knobAt: (x: number) => ({ left: `calc(8px + ${x} * (100% - 16px))` }),
  // Two native sliders over the bar: only their thumbs take the pointer, and the focused thumb shows the ring.
  range: {
    position: "absolute",
    inset: 0,
    boxSizing: "border-box",
    width: "100%",
    height: "100%",
    margin: 0,
    padding: 0,
    appearance: "none",
    backgroundColor: "transparent",
    pointerEvents: "none",
    outlineStyle: "none",
    "::-webkit-slider-thumb": {
      appearance: "none",
      pointerEvents: "auto",
      width: 16,
      height: 40,
      borderRadius: 999,
      backgroundColor: "transparent",
      borderWidth: 0,
      cursor: "ew-resize",
      outlineColor: "#A673EE",
      outlineOffset: 2,
      outlineWidth: 2,
      outlineStyle: { default: "none", ":focus-visible": "solid" },
    },
    "::-moz-range-thumb": {
      pointerEvents: "auto",
      width: 16,
      height: 40,
      borderRadius: 999,
      backgroundColor: "transparent",
      borderWidth: 0,
      cursor: "ew-resize",
    },
    "::-webkit-slider-runnable-track": { backgroundColor: "transparent", height: "100%" },
  },
})
