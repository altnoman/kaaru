/**
 * Every range-slider variant takes these props: a strip of a series' values with two knobs that pick a
 * stretch of it, by dragging or with the arrow keys. Sized by its container's width.
 */
export type RangeSliderProps = {
  /** One value per bucket, oldest first. The strip draws them to scale. */
  values: number[]
  /** One label per bucket, e.g. "Dec 14". Read out as each knob moves. */
  labels?: string[]
  /** Index of the first bucket in the window. Leave `from` and `to` out to let the slider keep its own window, starting with every bucket. */
  from?: number
  /** Index of the last bucket in the window. */
  to?: number
  /** Called with the new first and last index whenever a knob moves. The window always spans at least two buckets. */
  onChange?: (from: number, to: number) => void
  /** Accessible names for the two knobs. Default "Window start" and "Window end". */
  startLabel?: string
  endLabel?: string
}

/** Thirty days of SMS volume, Nov 15 to Dec 14: weekends lighter, a slow climb and a little noise. */
const DAYS = 30
const labels = Array.from({ length: DAYS }, (_, i) => {
  const d = 14 - (DAYS - 1 - i)
  return d > 0 ? `Dec ${d}` : `Nov ${30 + d}`
})
const values = Array.from({ length: DAYS }, (_, i) => {
  const offset = DAYS - 1 - i
  const weekend = offset % 7 === 1 || offset % 7 === 2
  const trend = 0.94 + (i / DAYS) * 0.1
  const wobble = Math.sin(i * 1.7) * 0.06 + Math.cos(i * 0.61) * 0.04
  return Math.round(34_200 * trend * (weekend ? 0.72 : 1.04) * (1 + wobble))
})

export const sample: RangeSliderProps = {
  values,
  labels,
  from: 8,
  to: 26,
  startLabel: "Window start",
  endLabel: "Window end",
}
