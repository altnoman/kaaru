/** Every target-dots variant takes these props: one dot per row on a shared 0-to-max scale, with a dashed target line through all rows. */
export type TargetDotsRow = {
  id: string
  name: string
  value: number
  /** The value as written beside the row, like "3.4%". */
  valueLabel: string
}

export type TargetDotsProps = {
  title: string
  subtitle: string
  headline?: string
  detail?: string
  /** Where the headline links to. */
  href?: string
  rows: TargetDotsRow[]
  target: number
  /** The right end of the scale. Values past it sit at the end. */
  max: number
  /** The footnote that names the target, like "Dashed line: 2% target". */
  targetLabel?: string
  /** Rows past the target stand out. When false, rows under the target stand out instead. Defaults to true. */
  higherIsWorse?: boolean
}

export const sample: TargetDotsProps = {
  title: "Dropped calls",
  subtitle: "Share of connected calls dropped",
  headline: "3.4%",
  detail: "in the Coastal region, the highest",
  href: "#quality",
  target: 2,
  max: 4,
  targetLabel: "Dashed line: 2% network target",
  rows: [
    { id: "coastal", name: "Coastal", value: 3.4, valueLabel: "3.4%" },
    { id: "mountain", name: "Mountain", value: 2.6, valueLabel: "2.6%" },
    { id: "north", name: "North", value: 2.2, valueLabel: "2.2%" },
    { id: "central", name: "Central", value: 1.8, valueLabel: "1.8%" },
    { id: "south", name: "South", value: 1.5, valueLabel: "1.5%" },
    { id: "metro", name: "Metro", value: 1.1, valueLabel: "1.1%" },
  ],
}
