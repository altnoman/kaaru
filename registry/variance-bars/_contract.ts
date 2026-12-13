/** Every variance-bars variant takes these props: bars that grow either way from plan. */
export type VarianceRow = {
  label: string
  /** Difference from plan, in percent. Negative is behind. */
  value: number
  /** Optional context, e.g. the row's share of the total, shown as text. */
  detail?: string
  /** The row's data is out of date; its bar is shown muted, never hidden. */
  stale?: boolean
}

export type VarianceBarsProps = {
  title: string
  subtitle: string
  rows: VarianceRow[]
  labels: { behind: string; ahead: string }
  /** Differences smaller than this, either way, count as on plan. */
  threshold?: number
}

export const sample: VarianceBarsProps = {
  title: "Answer rate against target",
  subtitle: "This week, by team",
  rows: [
    { label: "Sales", value: -6.4, detail: "34% of calls" },
    { label: "Support", value: 2.1, detail: "41% of calls" },
    { label: "Billing", value: -1.2, detail: "12% of calls" },
    { label: "Onboarding", value: 4.8, detail: "8% of calls" },
    { label: "After hours", value: -3.5, detail: "5% of calls · feed 3 h old", stale: true },
  ],
  labels: { behind: "Behind target", ahead: "Ahead of target" },
  threshold: 1.5,
}
