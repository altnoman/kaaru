/** One place traffic comes from, e.g. a country, drawn as a band as thick as its volume. */
export type FlowSource = {
  id: string
  label: string
  /** Its volume, e.g. inbound calls. Sets the band's thickness. */
  value: number
  /** The share that ended well, 0 to 100, e.g. its answer rate. */
  rate: number
  /** Further counts for the facts row, in the order of `FlowProps.counts`, e.g. numbers and channels. */
  counts?: number[]
}

/** A pool the traffic runs through, e.g. a channel pool. An idle pool carries nothing and hangs below the rest. */
export type FlowPool = {
  id: string
  label: string
  /** Its size, e.g. channels. Pools that carry split every source by their share of the carrying total. */
  size: number
  idle?: boolean
}

/** A count in the facts row under the flow, e.g. "Numbers" with "in 14 countries". */
export type FlowCount = { label: string; note?: string }

/** Every flow variant takes these props: traffic from its sources, through pools, to how it ended. */
export type FlowProps = {
  /** Names the flow for screen readers, e.g. "Inbound calls by country, through the channel pools". */
  title: string
  sources: FlowSource[]
  pools: FlowPool[]
  /** Short unit after a pool's size, e.g. "ch". */
  poolUnit?: string
  /** What a source is, singular, e.g. "Country". */
  sourceLabel: string
  /** What the volume is, e.g. "Inbound calls", with its period, e.g. "last 30 days". */
  valueLabel: string
  valueNote?: string
  /** What the rate is, e.g. "ASR". */
  rateLabel: string
  /** The two ends: the good one and the rest, e.g. "Answered" and "Not answered". */
  outcomes: { good: string; bad: string }
  counts?: FlowCount[]
  /** The action on an idle pool, e.g. "Assign". */
  idleAction?: string
  onIdleAction?: () => void
  /** Called with a source id when one is picked, or null when cleared. */
  onSelect?: (id: string | null) => void
  /** Opens a picked source's details. */
  onOpen?: (id: string) => void
  /** Opens the full list, from a row that folds the long tail on phones. */
  onMore?: () => void
}

export const sample: FlowProps = {
  title: "Inbound calls by country, through the channel pools, to how they ended",
  sourceLabel: "Country",
  valueLabel: "Inbound calls",
  valueNote: "last 30 days",
  rateLabel: "ASR",
  outcomes: { good: "Answered", bad: "Not answered" },
  poolUnit: "ch",
  counts: [
    { label: "Numbers", note: "in 14 countries" },
    { label: "Channels", note: "all pools" },
  ],
  idleAction: "Assign",
  pools: [
    { id: "shared", label: "Shared", size: 260 },
    { id: "dedicated", label: "Dedicated", size: 96 },
    { id: "idle", label: "Unassigned", size: 24, idle: true },
  ],
  sources: [
    { id: "us", label: "United States", value: 318400, rate: 67.1, counts: [912, 140] },
    { id: "uk", label: "United Kingdom", value: 142900, rate: 64.8, counts: [384, 64] },
    { id: "de", label: "Germany", value: 98300, rate: 63.2, counts: [296, 52] },
    { id: "nl", label: "Netherlands", value: 51200, rate: 68.9, counts: [184, 28] },
    { id: "es", label: "Spain", value: 42800, rate: 61.5, counts: [128, 18] },
    { id: "se", label: "Sweden", value: 38600, rate: 70.2, counts: [142, 20] },
    { id: "fr", label: "France", value: 31900, rate: 65.7, counts: [104, 16] },
    { id: "ca", label: "Canada", value: 27400, rate: 66.3, counts: [96, 14] },
    { id: "br", label: "Brazil", value: 19800, rate: 58.4, counts: [52, 8] },
    { id: "be", label: "Belgium", value: 14600, rate: 69.0, counts: [58, 8] },
    { id: "ie", label: "Ireland", value: 9800, rate: 67.4, counts: [24, 4] },
    { id: "pl", label: "Poland", value: 7200, rate: 64.1, counts: [18, 4] },
    { id: "mx", label: "Mexico", value: 6100, rate: 59.7, counts: [12, 2] },
    { id: "au", label: "Australia", value: 3400, rate: 66.0, counts: [8, 2] },
  ],
}
