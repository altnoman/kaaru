/** Every stacked-chart variant takes these props: bars split into two or three parts. */
export type StackedSeries = { id: string; label: string; values: number[] }

export type StackedChartProps = {
  title: string
  subtitle: string
  labels: string[]
  series: StackedSeries[]
  unit?: string
  total?: string
  /** A "now" line across the rail: `position` from 0 (start) to 1 (end), `label` such as "Now 2:40 pm". */
  now?: { position: number; label: string }
  /** Columns before this index have happened and stand solid; the rest are still to come. */
  pastUntil?: number
  /** Dots above the rail for things that need a look (0 to 1 along it); one may carry the label. */
  markers?: { position: number; label?: string }[]
  /** Legend labels for the faint still-to-come columns and the marker dots. */
  legend?: { future?: string; marker?: string }
}

export const sample: StackedChartProps = {
  title: "Calls this week",
  subtitle: "Inbound and outbound, by day",
  labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  series: [
    { id: "inbound", label: "Inbound", values: [1240, 1385, 1302, 1468, 1520, 612, 398] },
    { id: "outbound", label: "Outbound", values: [684, 742, 701, 810, 866, 214, 120] },
  ],
  total: "13,062 calls",
  now: { position: 0.5, label: "Now Thu 2:40 pm" },
  pastUntil: 4,
  markers: [{ position: 0.6 }, { position: 0.64 }, { position: 0.69, label: "3 · Over capacity" }],
  legend: { future: "Forecast", marker: "Over capacity" },
}
