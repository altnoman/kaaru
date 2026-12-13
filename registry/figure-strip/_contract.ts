/**
 * Every figure-strip variant takes these props: a row of figures, small trend lines and dividers read as
 * one line of evidence. Each figure carries its own note or change; a trend can hold a dashed target.
 */
export type StripFigure = {
  kind: "figure"
  label: string
  /** Already formatted, e.g. "96.8". */
  value: string
  /** Small unit after the value, e.g. "%". */
  unit?: string
  /** One quiet line under the value. Ignored when `delta` is given. */
  note?: string
  /** Change against a previous period. `value` is a signed fraction (0.064 = +6.4%); `label` is shown. */
  delta?: { value: number; label: string; good?: "up" | "down" }
  /** The figure is off its target and needs a look. */
  attention?: boolean
}

export type StripSpark = {
  kind: "spark"
  values: number[]
  /** Drawn as a dashed line across the trend. */
  target?: number
  /** Small caption under the trend, e.g. "Last 12 weeks". */
  caption?: string
  /** Value range of the trend; defaults to the data and target. */
  domain?: [number, number]
}

export type StripRule = { kind: "rule" }

export type FigureStripProps = {
  title?: string
  subtitle?: string
  items: (StripFigure | StripSpark | StripRule)[]
  /** Sit the strip on a soft tinted tray instead of a white card. */
  tray?: boolean
}

export const sample: FigureStripProps = {
  title: "Answered within 20 seconds",
  subtitle: "Against the 97% service level",
  items: [
    { kind: "figure", label: "Last 4 weeks", value: "96.4", unit: "%", note: "Target 97% · last year 95.9%", attention: true },
    { kind: "spark", values: [97.4, 97.2, 97.5, 97.1, 96.9, 97.0, 96.6, 96.8, 96.3, 96.5, 96.2, 96.4], target: 97, caption: "Last 12 weeks", domain: [96, 98] },
    { kind: "rule" },
    { kind: "figure", label: "Calls this week", value: "18,420", delta: { value: 0.064, label: "+6.4% on last week", good: "up" } },
    { kind: "figure", label: "Callbacks booked", value: "312", note: "Across all queues" },
  ],
}
