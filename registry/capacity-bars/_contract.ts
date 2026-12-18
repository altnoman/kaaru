/**
 * Every capacity-bars variant takes these props: peak use per bucket against a fixed capacity, the part
 * inside capacity at the bottom and the part past it stacked on top, with the capacity line drawn across.
 */
export type CapacityPoint = {
  /** Bucket label, e.g. "Dec 9" or "14:00". */
  label: string
  /** Use inside the capacity, e.g. flat-rate channels in use. */
  inside: number
  /** Use past the capacity, e.g. metered overflow. */
  over: number
}

export type CapacityBarsProps = {
  title: string
  subtitle: string
  /** The period the points cover, e.g. "7 days". Added after the subtitle. */
  rangeLabel?: string
  /** Names of the two parts, e.g. "Flat-rate channels" and "Metered overflow". */
  series: { inside: string; over: string }
  points: CapacityPoint[]
  /** The capacity line, e.g. 380 "Flat-rate channels owned". */
  limit?: { value: number; label: string }
  /** Extra entries for the ⋯ menu, under the number-format choices. */
  menu?: { id: string; label: string }[]
  /** Names the menu, e.g. "Chart"; its button reads "Chart options". */
  menuLabel?: string
  onMenu?: (id: string) => void
  /** Interface words. Each defaults to the English in the sample. */
  labels?: { stacked?: string; insideOnly?: string; hint?: string }
}

const CAP = 380

/** Seven days of peaks: a steady base with a little swing, cut at the 380 channels owned. */
export const sample: CapacityBarsProps = {
  title: "Peak concurrent inbound calls",
  subtitle: "Flat-rate channels in use and metered overflow, against the 380 flat-rate channels you own",
  rangeLabel: "7 days",
  series: { inside: "Flat-rate channels", over: "Metered overflow" },
  limit: { value: CAP, label: "Flat-rate channels owned" },
  points: Array.from({ length: 7 }, (_, i) => {
    const noise = Math.sin((i + 2) * 1.7) * 0.06 + Math.cos((i + 2) * 0.43) * 0.05
    const total = Math.round(372 * (1 + noise) + 22 * Math.sin((i + 2) * 0.9))
    return { label: `Dec ${9 + i}`, inside: Math.min(total, CAP), over: Math.max(0, total - CAP) }
  }),
  menuLabel: "Chart",
  menu: [{ id: "csv", label: "Export CSV" }],
  labels: { stacked: "Stacked", insideOnly: "Flat-rate only", hint: "Hover, tap or use the arrow keys for values" },
}
