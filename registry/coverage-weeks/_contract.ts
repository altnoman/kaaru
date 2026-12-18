/**
 * Every coverage-weeks variant takes these props: a few upcoming periods, each with what it costs and
 * the money left at its start. Cost past the money is the shortfall. One period is picked at a time;
 * its facts and how much of it is covered show below.
 */
export type CoverageWeek = {
  id: string
  /** The period, e.g. "Dec 22–28". */
  label: string
  /** What renews or falls due in the period. */
  cost: number
  /** Money left at the start of the period. */
  funds: number
  /** How many items renew, e.g. numbers. */
  count: number
  /** A second count that renews alongside, e.g. channels. */
  extra?: number
}

export type CoverageWeeksProps = {
  title: string
  subtitle: string
  weeks: CoverageWeek[]
  /** Leading currency sign for amounts. Defaults to "$". */
  currency?: string
  /** The period picked first. Defaults to the first one that runs short, else the first. */
  initialWeek?: number
  onWeekChange?: (index: number) => void
  /** One quiet rule in the footer, e.g. how renewals are charged. */
  note?: string
  /** Opens one period's detail, e.g. what renews that week. */
  onOpen?: (index: number) => void
  /** Offers to cover the picked period's shortfall; gets the amount missing. */
  onAddFunds?: (shortBy: number) => void
  /** Interface words. Each defaults to the English in the sample. */
  labels?: {
    count?: string
    extra?: string
    /** After the extra count in the column's count mode, e.g. "ch" → "+380 ch". */
    extraShort?: string
    cost?: string
    funds?: string
    covered?: string
    short?: string
    legendCost?: string
    legendFunds?: string
    legendShort?: string
  }
}

export const sample: CoverageWeeksProps = {
  title: "Renewals",
  subtitle: "What renews in the next four weeks, and whether funds cover it",
  currency: "$",
  note: "Numbers and channels renew from the prepaid balance on their own dates. A number that can’t renew is blocked 7 days after it expires.",
  weeks: [
    { id: "w51", label: "Dec 15–21", cost: 2960, funds: 11860, count: 412, extra: 0 },
    { id: "w52", label: "Dec 22–28", cost: 8840, funds: 6700, count: 1184, extra: 380 },
    { id: "w01", label: "Dec 29–Jan 4", cost: 1190, funds: 5200, count: 356, extra: 0 },
    { id: "w02", label: "Jan 5–11", cost: 1880, funds: 6400, count: 466, extra: 24 },
  ],
  labels: {
    count: "Numbers",
    extra: "Channels",
    extraShort: "ch",
    cost: "Renewal cost",
    funds: "Funds before",
    covered: "covered",
    short: "short",
    legendCost: "Renewals",
    legendFunds: "Funds left at the start of the week",
    legendShort: "Not covered",
  },
}
