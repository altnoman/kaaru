import type { IconSvgElement } from "@hugeicons/react"

/** Every drawer variant takes these props: a side panel (desktop) or sheet (phone) with details. */
export type DrawerRow = {
  id: string
  label: string
  /** The figure at the row's end. Pass "" on rows that end in an action or a current chip. */
  value: string
  tone?: "positive" | "warning" | "critical" | "neutral"
  /** A muted second line under the label. */
  detail?: string
  /** A small button at the row's end, e.g. "Receipt" or "Choose"; it calls onRowAction. */
  action?: string
  actionIcon?: IconSvgElement
  /** Marks the row as the one in use; variants draw this label as a chip in place of the action, e.g. "Active". */
  current?: string
}

/** A headline figure in a tile above the rows. */
export type DrawerStat = { id: string; label: string; value: string }

export type DrawerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  subtitle: string
  /** A short paragraph that leads the panel. */
  lede?: string
  rows: DrawerRow[]
  primaryAction?: string
  secondaryAction?: string
  onPrimaryAction?: () => void
  onSecondaryAction?: () => void
  /**
   * "modal" (default) opens over the page with the native <dialog> top layer.
   * "inline" renders the panel in place, for previews and docs.
   */
  presentation?: "modal" | "inline"
  /** Two or three headline figures in tiles above the rows. */
  stats?: DrawerStat[]
  /** One part of a whole as a bar, e.g. delivered of submitted; tone "warning" or "critical" marks it as weak. */
  meter?: { label: string; value: number; max: number; tone?: DrawerRow["tone"] }
  /** A boxed note above the rows, e.g. the most recent alert. */
  callout?: { eyebrow: string; title: string; body: string }
  /** A small heading over the rows, e.g. "Plans". */
  rowsLabel?: string
  /** Called with the row id when a row's own action is pressed. */
  onRowAction?: (id: string) => void
  /** A glyph on the primary button. */
  primaryActionIcon?: IconSvgElement
  /** A status line above the rows: a mark drawn by tone and its word, e.g. "Active". */
  status?: { label: string; tone?: DrawerRow["tone"] }
  /** Small buttons under the rows that open related pages, e.g. "Statement". */
  links?: { id: string; label: string; icon?: IconSvgElement }[]
  onLink?: (id: string) => void
}

export const sample: Omit<DrawerProps, "open" | "onOpenChange"> = {
  title: "Main line",
  subtitle: "+1 415 555 0142 · Sales queue",
  lede: "Answer rate dropped after 4 pm. Two agents are on break and the overflow rule sends calls to voicemail.",
  rows: [
    { id: "answered", label: "Answered today", value: "184", tone: "positive" },
    { id: "missed", label: "Missed", value: "23", tone: "critical" },
    { id: "wait", label: "Average wait", value: "1m 42s", tone: "warning" },
    { id: "agents", label: "Agents on shift", value: "6 of 8", tone: "neutral" },
  ],
  primaryAction: "Add overflow agent",
  secondaryAction: "Open routing",
  stats: [
    { id: "answer", label: "Answer rate", value: "88.9%" },
    { id: "wait", label: "Average wait", value: "1:42" },
  ],
  meter: { label: "184 of 207 calls answered", value: 184, max: 207, tone: "warning" },
}

/** Rows that end in a choice: a boxed note, a heading over the rows, one current row and two actions. */
export const samplePlans: Omit<DrawerProps, "open" | "onOpenChange"> = {
  title: "Fraud protection",
  subtitle: "Standard plan · Active",
  callout: {
    eyebrow: "Recent alert",
    title: "Fraud screening blocked 1,284 SMS to +880 and +92 ranges",
    body: "An artificial traffic pattern on the Halden EU sign-up flow since 06:40. €312 saved so far; the senders are paused.",
  },
  rowsLabel: "Plans",
  rows: [
    { id: "standard", label: "Standard", detail: "Your plan", value: "", current: "Active" },
    { id: "advanced", label: "Advanced", detail: "€40 a month", value: "", action: "Choose" },
    { id: "premium", label: "Premium", detail: "€200 a month", value: "", action: "Choose" },
  ],
}
