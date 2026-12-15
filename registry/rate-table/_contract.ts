import type { IconSvgElement } from "@hugeicons/react"
import { Globe02Icon } from "@hugeicons/core-free-icons"

/**
 * Every rate-table variant takes these props: rows ranked by a success rate, the rate drawn as a bar in
 * each row and rows under the weak line marked. Sorting, the one filter and the row count live inside the
 * variant; opening a row is the caller's.
 */
export type RateTableColumn = {
  key: string
  label: string
  /** How a number cell reads: "int" → 18,420, "pct" → 71.0%. Formatted columns align right. Plain text when left out. */
  format?: "int" | "pct"
}

/** One record: a value per column key, plus its id. */
export type RateTableRow = Record<string, string | number> & { id: string }

export type RateTableProps = {
  title: string
  subtitle: string
  /** The first column names the row, e.g. the network. */
  columns: RateTableColumn[]
  rows: RateTableRow[]
  /** The percent column (0–100) drawn with a bar, e.g. "success". */
  rateKey: string
  /** Rates under this need a look and take the weak fill. Defaults to 90. */
  weakBelow?: number
  /** Plural noun after the row count, e.g. "networks". Defaults to "rows". */
  countNoun?: string
  /** One column to filter by: its key, the menu's name, its "all" choice and an optional glyph. */
  filter?: { key: string; label: string; allLabel: string; icon?: IconSvgElement }
  /** Where sorting starts. Defaults to the rate column, lowest first. */
  sort?: { key: string; dir: "asc" | "desc" }
  /**
   * What follows the row's name in compact rows and in its open label. "Egypt · 18,420 submitted" is
   * the `key` column, then `volumeKey` in its column's format, then `volumeLabel`.
   */
  rowMeta?: { key: string; volumeKey?: string; volumeLabel?: string }
  /** Opens one row, e.g. its delivery logs. */
  onOpen?: (id: string) => void
}

export const sample: RateTableProps = {
  title: "SMS delivery by network",
  subtitle: "Last 30 days, lowest success first",
  columns: [
    { key: "network", label: "Network" },
    { key: "country", label: "Country" },
    { key: "submitted", label: "Submitted", format: "int" },
    { key: "delivered", label: "Delivered", format: "int" },
    { key: "success", label: "Success", format: "pct" },
    { key: "dlr", label: "DLR", format: "pct" },
  ],
  rows: [
    { id: "vodafone-eg", network: "Vodafone", country: "Egypt", submitted: 18420, delivered: 13080, success: 71.0, dlr: 88.2 },
    { id: "jazz-pk", network: "Jazz", country: "Pakistan", submitted: 22910, delivered: 19930, success: 87.0, dlr: 91.4 },
    { id: "airtel-in", network: "Airtel", country: "India", submitted: 64300, delivered: 58770, success: 91.4, dlr: 96.1 },
    { id: "telcel-mx", network: "Telcel", country: "Mexico", submitted: 41880, delivered: 39450, success: 94.2, dlr: 97.0 },
    { id: "o2-de", network: "O2", country: "Germany", submitted: 88120, delivered: 85470, success: 97.0, dlr: 98.8 },
    { id: "tmobile-us", network: "T-Mobile", country: "United States", submitted: 212400, delivered: 208300, success: 98.1, dlr: 99.2 },
    { id: "vodafone-uk", network: "Vodafone", country: "United Kingdom", submitted: 154600, delivered: 152300, success: 98.5, dlr: 99.4 },
  ],
  rateKey: "success",
  weakBelow: 90,
  countNoun: "networks",
  filter: { key: "country", label: "Country", allLabel: "All countries", icon: Globe02Icon },
  sort: { key: "success", dir: "asc" },
  rowMeta: { key: "country", volumeKey: "submitted", volumeLabel: "submitted" },
}
