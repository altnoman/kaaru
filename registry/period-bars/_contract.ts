/**
 * Every period-bars variant takes these props: a few figures in one card, each with this period's bar
 * over the previous period's, on the figure's own scale.
 */
export type PeriodMetric = {
  id: string
  label: string
  /** This period's figure, formatted. A leading currency sign or a trailing unit is set smaller, e.g. "€1,183". */
  value: string
  /** The previous period's figure, formatted the same way, e.g. "€476". */
  previousValue: string
  /** This period and the previous one, in the same unit. Both bars are scaled to the larger of the two. */
  now: number
  previous: number
}

export type PeriodBarsProps = {
  title: string
  subtitle: string
  /** This period's name, written over its bar and read out with it, e.g. "30 days". */
  period: string
  /** The word written before the previous figure over the second bar. Defaults to "Before". */
  previousLabel?: string
  metrics: PeriodMetric[]
  /** Label of the round corner button, e.g. "Recent alerts and plans". */
  action?: string
  onAction?: () => void
}

export const sample: PeriodBarsProps = {
  title: "Fraud protection",
  subtitle: "Standard plan · Active",
  period: "30 days",
  previousLabel: "Before",
  action: "Recent alerts and plans",
  metrics: [
    { id: "blocked", label: "Messages blocked", value: "4,870", previousValue: "1,960", now: 4870, previous: 1960 },
    { id: "saved", label: "Money saved", value: "€1,183", previousValue: "€476", now: 1183, previous: 476 },
  ],
}
