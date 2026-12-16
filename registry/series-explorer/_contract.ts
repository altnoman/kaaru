/**
 * Every series-explorer variant takes these props: volume over time for one of several series at a time,
 * picked by tabs. A readout follows the pointer (or arrow keys), the peak is called out, and a brush below
 * trims the window the chart and readout show.
 */
export type ExplorerSeries = {
  id: string
  /** Full name, used in the readout and read out, e.g. "Verify requests". */
  label: string
  /** A shorter tab label, e.g. "Verify". Defaults to `label`. */
  tab?: string
  /** The unit after a value in the readout, e.g. "calls". */
  unit?: string
}

export type ExplorerPoint = {
  /** Bucket label, e.g. "Dec 14" or "09:00". */
  label: string
  /** One value per series, in the order of `series`. */
  values: number[]
}

export type SeriesExplorerProps = {
  title: string
  subtitle: string
  /** The period the points cover, e.g. "30 days". Added after the subtitle and to the data table's caption. */
  rangeLabel?: string
  series: ExplorerSeries[]
  /**
   * The buckets for the chosen period. The brush window resets to all of them when their number, or their
   * first or last label, changes; switching series or changing values alone keeps the window.
   */
  points: ExplorerPoint[]
  /** Id of the series shown. Leave out to let the component keep its own choice, starting with the first. */
  value?: string
  onChange?: (id: string) => void
  /** Accessible name for the series tabs. Defaults to "Series". */
  tabsLabel?: string
  /** Interface words, for other languages. Each defaults to the English shown in the sample. */
  labels?: {
    perBucket?: string
    vsAverage?: string
    peak?: string
    windowStart?: string
    windowEnd?: string
    /** Read after the chart's name, e.g. "Use the arrow keys to read each value." */
    keysHint?: string
  }
  /** Entries for the ⋯ menu in the corner. No menu when left out. */
  menu?: { id: string; label: string }[]
  /** Names the menu, e.g. "Traffic"; its button reads "Traffic options". */
  menuLabel?: string
  onMenu?: (id: string) => void
}

/** Sample traffic: Nov 15 to Dec 14, weekends lighter, a slow climb and a little noise. */
const BASE = [34_200, 8_640, 2_610, 5_430, 137]
const wobble = (i: number, k: number) => Math.sin(i * 1.7 + k * 2.3) * 0.06 + Math.cos(i * 0.61 + k) * 0.04
const DAYS = 30

export const sample: SeriesExplorerProps = {
  title: "Traffic",
  subtitle: "Volume per API, for the selected range",
  rangeLabel: "30 days",
  tabsLabel: "API",
  series: [
    { id: "sms", label: "SMS" },
    { id: "messages", label: "Messages" },
    { id: "voice", label: "Voice minutes", tab: "Voice" },
    { id: "verify", label: "Verify requests", tab: "Verify" },
    { id: "video", label: "Video minutes", tab: "Video" },
  ],
  points: Array.from({ length: DAYS }, (_, i) => {
    const offset = DAYS - 1 - i
    const d = 14 - offset
    const weekend = offset % 7 === 1 || offset % 7 === 2
    const trend = 0.94 + (i / DAYS) * 0.1
    return {
      label: d > 0 ? `Dec ${d}` : `Nov ${30 + d}`,
      values: BASE.map((b, k) => Math.round(b * trend * (weekend ? 0.72 : 1.04) * (1 + wobble(i, k)))),
    }
  }),
  labels: {
    perBucket: "Per bucket",
    vsAverage: "Vs average",
    peak: "Peak",
    windowStart: "Window start",
    windowEnd: "Window end",
    keysHint: "Use the arrow keys to read each value.",
  },
}
