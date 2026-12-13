/**
 * Every breakdown variant takes these props: rows (or columns) split into named parts, either as shares of
 * each row or as counts on one shared length, with one row called out.
 */
export type BreakdownPart = {
  id: string
  label: string
  /** How the part is drawn. Defaults by order: solid, mid, soft, hatch, dashedAlert, outline. */
  style?: "solid" | "mid" | "soft" | "hatch" | "dashedAlert" | "outline"
}

export type BreakdownRow = {
  id: string
  name: string
  href?: string
  /** The figure written beside the row, like "18 short". */
  valueLabel?: string
  /** One value per part, in the order of `parts`. */
  values: number[]
  /** Called-out row. When no row sets it, the row with the largest share of the last part is called out. */
  focus?: boolean
}

export type BreakdownProps = {
  title: string
  subtitle: string
  headline?: string
  detail?: string
  /** Where the headline links to. */
  href?: string
  parts: BreakdownPart[]
  rows: BreakdownRow[]
  /** share: each row fills its own length. absolute: bar length follows the row's total against the largest. */
  mode?: "share" | "absolute"
}

/** Shares of each market's calls by route; the gray route is the part to watch. */
export const sample: BreakdownProps = {
  title: "Who carries the calls",
  subtitle: "Share of outbound minutes by route",
  headline: "14%",
  detail: "on gray routes; Lagos is highest at 31%",
  href: "#routes",
  mode: "share",
  parts: [
    { id: "direct", label: "Direct", style: "solid" },
    { id: "partner", label: "Partner", style: "soft" },
    { id: "gray", label: "Gray route", style: "hatch" },
  ],
  rows: [
    { id: "lagos", name: "Lagos", values: [44, 25, 31], focus: true },
    { id: "nairobi", name: "Nairobi", values: [52, 26, 22] },
    { id: "manila", name: "Manila", values: [58, 24, 18] },
    { id: "dhaka", name: "Dhaka", values: [61, 27, 12] },
    { id: "lima", name: "Lima", values: [66, 26, 8] },
    { id: "warsaw", name: "Warsaw", values: [74, 21, 5] },
  ],
}

/** Where each market's missing agents are stuck, closest to starting first. */
export const sampleRows: BreakdownProps = {
  title: "Agents short of target",
  subtitle: "Where each site's gap is stuck",
  headline: "31 short",
  detail: "24 already signed, waiting to start",
  mode: "absolute",
  parts: [
    { id: "background", label: "Background check", style: "solid" },
    { id: "training", label: "Training", style: "mid" },
    { id: "signed", label: "Signed", style: "soft" },
    { id: "open", label: "No candidate", style: "dashedAlert" },
  ],
  rows: [
    { id: "austin", name: "Austin contact center", href: "#austin", valueLabel: "18 short", values: [4, 3, 5, 6] },
    { id: "tampa", name: "Tampa contact center", href: "#tampa", valueLabel: "13 short", values: [3, 2, 7, 1] },
  ],
}

/** Every number still to port, one block per market, largest first. */
export const sampleBeds: BreakdownProps = {
  title: "Numbers still to port",
  subtitle: "Numbers in the move, ported and to come",
  headline: "3,120 numbers",
  detail: "Dallas has the most to port, 1,240 numbers",
  href: "#porting",
  mode: "absolute",
  parts: [
    { id: "ported", label: "Ported", style: "solid" },
    { id: "toPort", label: "To come", style: "outline" },
  ],
  rows: [
    { id: "dallas", name: "Dallas", values: [1460, 1240] },
    { id: "denver", name: "Denver", values: [1820, 760] },
    { id: "boston", name: "Boston", values: [2100, 540] },
    { id: "miami", name: "Miami", values: [1380, 380] },
    { id: "seattle", name: "Seattle", values: [1700, 200] },
  ],
}
