/**
 * Every stat-row variant takes these props: a few headline figures in one frame, each with a
 * small picture of what its figure means.
 */
export type StatVisual =
  /** Value against a target, as shares from 0 to 1. A shortfall shows up to the target mark. */
  | { kind: "target"; value: number; target: number }
  /** A share of a whole (0 to 1), drawn as slots, e.g. seats or channels in use. */
  | { kind: "share"; value: number; slots?: number }
  /** A change between two points in time, e.g. last year to this year. */
  | { kind: "change"; from: number; to: number; fromLabel: string; toLabel: string; min: number; max: number }
  /** Two or three periods as stacked bars. `value` is a share of the longest bar (0 to 1). */
  | { kind: "compare"; rows: { label: string; value: number; current?: boolean }[] }

export type Stat = {
  id: string
  label: string
  /** The figure, formatted, e.g. "92.4%". */
  value: string
  /** Context at the top right, e.g. "Target 95%" or "2025, down from 20.7%". */
  note?: string
  visual?: StatVisual
}

export type StatRowProps = {
  stats: Stat[]
  /** Accessible name for the row. */
  label?: string
}

export const sample: StatRowProps = {
  label: "Headline figures",
  stats: [
    { id: "answer", label: "Answer rate today", value: "92.4%", note: "Target 95%", visual: { kind: "target", value: 0.924, target: 0.95 } },
    { id: "occupancy", label: "Agent occupancy", value: "60%", note: "This week's average", visual: { kind: "share", value: 0.6, slots: 40 } },
    {
      id: "margin",
      label: "Net margin",
      value: "17.5%",
      note: "2025, down from 20.7%",
      visual: { kind: "change", from: 0.207, to: 0.175, fromLabel: "2024", toLabel: "2025", min: 0.16, max: 0.22 },
    },
    {
      id: "revenue",
      label: "Revenue",
      value: "$13.7M",
      note: "2025, up 22.4%",
      visual: { kind: "compare", rows: [{ label: "2024", value: 0.817 }, { label: "2025", value: 1, current: true }] },
    },
  ],
}
