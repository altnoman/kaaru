/** Every tabs variant takes these props. Controlled. */
export type TabItem = {
  id: string
  label: string
  count?: number
  /** A shorter label for phones, e.g. "30D" for "Last 30 days". */
  short?: string
}

export type TabsProps = {
  items: TabItem[]
  value: string
  onChange: (id: string) => void
  /** Accessible name for the tab list. */
  label: string
  /** Fills its row, the items sharing the width. */
  stretch?: boolean
  /** "s" for a card head, "m" (default) for a page row. */
  size?: "s" | "m"
}

export const sample = {
  label: "Call status",
  items: [
    { id: "all", label: "All", count: 1914 },
    { id: "live", label: "Live", count: 142 },
    { id: "queue", label: "In queue", count: 9 },
    { id: "missed", label: "Missed", count: 118 },
    { id: "voicemail", label: "Voicemail", count: 64 },
  ] satisfies TabItem[],
  value: "live",
}
