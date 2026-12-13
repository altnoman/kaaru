/** Every page-header variant takes these props. */
export type HeaderAction = { id: string; label: string; primary?: boolean }

export type HeaderProps = {
  title: string
  subtitle?: string
  breadcrumb?: string[]
  actions?: HeaderAction[]
  searchPlaceholder?: string
  user?: { name: string; avatar: string }
  onAction?: (id: string) => void
  /** A short as-of or freshness note that sits beside the action, e.g. "As of 10:42 am". */
  meta?: string
  /** A link back to the parent page, drawn with a leading arrow above the title. */
  back?: { label: string }
  onBack?: () => void
  /** One verdict sentence; variants that support it show it as the line under the title in place of the subtitle. */
  verdict?: string
}

export const sample: HeaderProps = {
  title: "Overview",
  subtitle: "Tuesday, November 25 · 1,914 calls so far today",
  breadcrumb: ["Halden Voice", "Overview"],
  actions: [
    { id: "export", label: "Export" },
    { id: "number", label: "Buy a number", primary: true },
  ],
  searchPlaceholder: "Search numbers, users, calls…",
  user: { name: "Faisal Rahman", avatar: "/avatars/faisal.svg" },
  meta: "As of Nov 25, 4:42 pm",
  back: { label: "All queues" },
  verdict: "Answer rate is on target, but the sales queue is missing 1 in 5 calls since 4 pm.",
}
