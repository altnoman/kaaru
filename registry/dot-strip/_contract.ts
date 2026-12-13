/** Every dot-strip variant takes these props: one dot per item on one even axis, sized by volume, with the worst one called out. */
export type StripDot = {
  id: string
  name: string
  /** Where the dot sits on the axis, in the axis unit. */
  value: number
  /** Volume behind the dot. Bigger weight, bigger dot. */
  weight?: number
  /** The called-out dot. When no dot sets it, the one with the largest value is called out. */
  focus?: boolean
}

export type DotStripProps = {
  title: string
  subtitle: string
  headline?: string
  /** A short note beside the headline, like "+31 s vs the fastest". */
  aside?: string
  detail?: string
  /** Where the headline links to. */
  href?: string
  dots: StripDot[]
  /** The value at the right end of the axis. The left end is 0. */
  axisMax: number
  ticks: { at: number; label: string }[]
}

export const sample: DotStripProps = {
  title: "Time to answer",
  subtitle: "Last 30 days. Bigger dot, busier site.",
  headline: "48 s",
  aside: "+31 s vs the fastest",
  detail: "Manila · 6% hang up before an answer",
  href: "#queues",
  axisMax: 60,
  ticks: [0, 15, 30, 45, 60].map((s) => ({ at: s, label: `${s} s` })),
  dots: [
    { id: "manila", name: "Manila", value: 48, weight: 2100, focus: true },
    { id: "austin", name: "Austin", value: 34, weight: 3400 },
    { id: "lisbon", name: "Lisbon", value: 27, weight: 1300 },
    { id: "tampa", name: "Tampa", value: 22, weight: 2800 },
    { id: "krakow", name: "Krakow", value: 19, weight: 900 },
    { id: "cebu", name: "Cebu", value: 17, weight: 1600 },
  ],
}
