/** Every bar-chart variant takes these props. */
export type BarDatum = {
  label: string
  value: number
  /** One quiet line under the label, e.g. "Peak at 11a". */
  meta?: string
  /** The same bar in the previous period, drawn as a tick on the track. */
  previous?: number
  /** Change against the previous period, already formatted, e.g. "+7%". */
  delta?: string
  /** The change is a drop; it is set firmer. */
  deltaDown?: boolean
}

export type BarChartProps = {
  title: string
  subtitle: string
  data: BarDatum[]
  unit?: string
  /** Label of the bar the story is about; it gets the accent. */
  highlight?: string
  /** Legend labels for the bar (current) and the tick (previous). */
  legend?: { current: string; previous: string }
}

export const sample: BarChartProps = {
  title: "Calls by weekday",
  subtitle: "Average over the last eight weeks",
  data: [
    { label: "Mon", value: 1824, meta: "Peak at 10a", previous: 1702, delta: "+7%" },
    { label: "Tue", value: 2014, meta: "Peak at 11a", previous: 1890, delta: "+7%" },
    { label: "Wed", value: 1966, meta: "Peak at 11a", previous: 1948, delta: "+1%" },
    { label: "Thu", value: 2241, meta: "Peak at 2p", previous: 2010, delta: "+11%" },
    { label: "Fri", value: 2386, meta: "Peak at 3p", previous: 2122, delta: "+12%" },
    { label: "Sat", value: 826, meta: "Peak at 12p", previous: 902, delta: "−8%", deltaDown: true },
    { label: "Sun", value: 518, meta: "Peak at 1p", previous: 560, delta: "−8%", deltaDown: true },
  ],
  highlight: "Fri",
  legend: { current: "Last 8 weeks", previous: "Same weeks last year" },
}
