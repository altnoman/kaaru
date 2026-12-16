/**
 * Every waffle variant takes these props: one total drawn as a field of dots, each an equal share,
 * filled by the part it belongs to, with each part's share, count and name under it, and a switch
 * between cuts of the same total.
 */
export type WafflePart = {
  label: string
  value: number
  /** A quiet note, e.g. the range the part covers ("MOS 4.3 and up"). Variants show it as a tooltip. */
  note?: string
}

export type WaffleView = {
  id: string
  /** Switch label, e.g. "MOS bands". */
  label: string
  /** Best first: the first parts fill deepest, the last is drawn as an outline. */
  parts: WafflePart[]
}

export type WaffleProps = {
  title: string
  subtitle: string
  /** One or more cuts of the same total. With two or more, a switch picks between them. */
  views: WaffleView[]
  /** Accessible name for the switch, e.g. "Quality view". */
  viewsLabel?: string
  /** Dots across and down. Default to the variant's own grid. */
  columns?: number
  rows?: number
  /** A part's cell was pressed, e.g. to open those calls in the logs. */
  onPick?: (viewId: string, label: string) => void
}

export const sample: WaffleProps = {
  title: "Call quality",
  subtitle: "Calls by MOS band, last 30 days · 1,130 calls with quality issues",
  viewsLabel: "Quality view",
  views: [
    {
      id: "mos",
      label: "MOS bands",
      parts: [
        { label: "Excellent", value: 52180, note: "MOS 4.3 and up" },
        { label: "Good", value: 12940, note: "MOS 4.0 to 4.3" },
        { label: "Fair", value: 2690, note: "MOS 3.6 to 4.0" },
        { label: "Poor", value: 830, note: "MOS 3.1 to 3.6" },
        { label: "Bad", value: 300, note: "Below MOS 3.1" },
      ],
    },
    {
      id: "hangup",
      label: "Who hung up",
      parts: [
        { label: "Caller", value: 41260 },
        { label: "Callee", value: 26120 },
        { label: "Network", value: 1560 },
      ],
    },
  ],
}
