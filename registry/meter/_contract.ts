/** Every meter variant takes these props: one value against a limit, as a bar. */
export type MeterProps = {
  label: string
  value: number
  max: number
  /** Formatted reading, e.g. "8,420 of 12,000 min". */
  reading: string
  caption?: string
  /** Positions (in value units) of tick marks such as alert thresholds. */
  marks?: number[]
  /** Where the plan says the value should be by now (in value units), drawn as a dashed marker. */
  planned?: number
  /** Names the planned marker, e.g. "Pace for today: 7,600 min". */
  plannedLabel?: string
  /** The value needs a look, e.g. it is off the planned pace. */
  attention?: boolean
}

export const sample: MeterProps = {
  label: "Included minutes",
  value: 8420,
  max: 12000,
  reading: "8,420 of 12,000 min",
  caption: "Resets in 6 days",
  marks: [9600],
  planned: 7600,
  plannedLabel: "Pace for today: 7,600 min",
  attention: true,
}
