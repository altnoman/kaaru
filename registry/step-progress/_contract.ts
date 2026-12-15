/** Every step-progress variant takes these props: named stages on a line, with the current one marked. */
export type StepProgressProps = {
  steps: { id: string; label: string }[]
  /** Index of the current step. Steps before it are done. */
  current: number
  /** The current step is waiting on someone. */
  held?: boolean
  heldLabel?: string
  caption?: string
  /** How many items wait at the current step, e.g. 3 numbers held. Variants that draw items as tokens use it. */
  heldCount?: number
  /** What `heldCount` counts, e.g. "numbers held". */
  heldUnit?: string
}

export const sample: StepProgressProps = {
  steps: [
    { id: "request", label: "Requested" },
    { id: "docs", label: "Documents" },
    { id: "carrier", label: "Carrier review" },
    { id: "scheduled", label: "Scheduled" },
    { id: "live", label: "Live" },
  ],
  current: 2,
  held: true,
  heldLabel: "Waiting on a signed letter of authorization",
  caption: "Port-in of 12 numbers · PO-2291",
}
