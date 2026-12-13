/** Every heatmap variant takes these props: values by day and hour. */
export type HeatmapProps = {
  title: string
  subtitle: string
  rows: string[]
  columns: string[]
  /** values[row][column] */
  values: number[][]
  unit?: string
  /** A figure that leads the card, like "8 hours". */
  headline?: string
  /** One line under the headline. */
  detail?: string
  /** Fixed bands instead of shares of the largest value: three ascending edges in the values' unit make four bands, each with a label. */
  bands?: { edges: [number, number, number]; labels: [string, string, string, string] }
  /** Cells under this value are problem cells and get a red outline. */
  alertBelow?: number
  /** Cells with no value, as [row, column] pairs. Drawn as a dashed outline. */
  missing?: [number, number][]
  /** What a missing cell means, like "Closed". */
  missingLabel?: string
  /** Links for the row names, in the order of `rows`. */
  rowHrefs?: string[]
  /** Full names for the columns, shown on hover. */
  columnTitles?: string[]
}

const hours = ["8a", "9a", "10a", "11a", "12p", "1p", "2p", "3p", "4p", "5p", "6p"]
const hourTitles = ["8 am", "9 am", "10 am", "11 am", "12 pm", "1 pm", "2 pm", "3 pm", "4 pm", "5 pm", "6 pm"]
const shape = [0.3, 0.7, 0.95, 1, 0.8, 0.65, 0.85, 0.9, 0.75, 0.5, 0.25]
const days = ["Mon", "Tue", "Wed", "Thu", "Fri"]
const dayScale = [0.9, 1, 0.95, 1.05, 0.8]

export const sample: HeatmapProps = {
  title: "Busy hours",
  subtitle: "Inbound calls by hour, last 4 weeks",
  rows: days,
  columns: hours,
  values: days.map((_, d) => shape.map((s, h) => Math.round(s * dayScale[d] * 140 + ((d * 7 + h * 3) % 11)))),
  unit: "calls",
  headline: "8 hours",
  detail: "under 50 calls. Wed 6 pm is quietest, 33 calls",
  bands: { edges: [50, 90, 120], labels: ["Under 50", "50–90", "90–120", "120 and up"] },
  alertBelow: 50,
  missing: [
    [4, 9],
    [4, 10],
  ],
  missingLabel: "Closed",
  rowHrefs: days.map((d) => `#${d.toLowerCase()}`),
  columnTitles: hourTitles,
}
