import type { IconSvgElement } from "@hugeicons/react"
import { Cancel01Icon, Notification01Icon, Settings02Icon } from "@hugeicons/core-free-icons"

/** Every list variant takes these props. */
export type ListItem = {
  id: string
  title: string
  meta: string
  value?: string
  /** A second gray line under the value, e.g. the date it renews. */
  valueDetail?: string
  tone?: "positive" | "warning" | "critical" | "neutral"
  /** A second gray line under the title, e.g. what changed or by how much. */
  detail?: string
  /** A short button label for this row, e.g. "Call back" or "Fix". */
  action?: string
  /** How much of a limit is used, 0 to 100, drawn as a thin bar under the meta. Full at 100. */
  progress?: number
  /** A group the item belongs to, e.g. its product. Variants that filter show "All" plus one choice per group. */
  group?: string
}

/** One option in a row's ⋯ menu. */
export type ListMenuOption = { id: string; label: string; detail?: string; icon?: IconSvgElement }

export type ListProps = {
  title: string
  subtitle: string
  items: ListItem[]
  action?: string
  onAction?: () => void
  /** Icon drawn before the action's label, e.g. a bell on "Subscribe". */
  actionIcon?: IconSvgElement
  /** Called with the item id when a row's own action is pressed. */
  onItemAction?: (id: string) => void
  /** A quiet line at the foot of the list, beside the action, e.g. "Next bill dates, in order". */
  footnote?: string
  /** Options in every row's ⋯ menu, e.g. Manage and Cancel renewal. No ⋯ when left out. */
  itemMenu?: ListMenuOption[]
  /** Called with the item id and the option id when a row's menu option is picked. */
  onItemMenu?: (id: string, optionId: string) => void
  /** Accessible name for the group filter, e.g. "Product". */
  groupsLabel?: string
}

export const sample: ListProps = {
  title: "Needs attention",
  subtitle: "5 items, most urgent first",
  items: [
    { id: "1", title: "Sales queue is missing 1 in 5 calls", meta: "Since 4:10 pm · overflow goes to voicemail", value: "21%", tone: "critical", action: "Add agent", detail: "Missed calls: 6% → 21%" },
    { id: "2", title: "Balance covers about 3 days", meta: "Auto top-up is off", value: "$184.20", tone: "warning", action: "Top up", detail: "Daily spend: $52 → $61" },
    { id: "3", title: "2 desk phones offline at Dhaka office", meta: "Last seen 08:12", tone: "warning", detail: "Phones online: 24 → 22" },
    { id: "4", title: "Port-in for 12 numbers needs a signature", meta: "Order PO-2291 · opened yesterday", value: "12", tone: "neutral", action: "Sign", detail: "Numbers ported: 0 of 12" },
    { id: "5", title: "November invoice paid", meta: "Settled 07:30", value: "$4,218.40", tone: "positive", detail: "Balance due: $4,218.40 → $0" },
  ],
  action: "View all",
}

/** Renewals due soon, each with its price, the date under it and a ⋯ menu. */
export const sampleRenewals: ListProps = {
  title: "Numbers renewing this week",
  subtitle: "6 of 168 numbers, €8.42 in all",
  items: [
    { id: "n1", title: "+1 415 555 0142", meta: "US · Mobile · SMS, Voice & MMS", value: "€0.93", valueDetail: "Dec 16" },
    { id: "n2", title: "+1 415 555 0177", meta: "US · Mobile · SMS, Voice & MMS", value: "€0.93", valueDetail: "Dec 16" },
    { id: "n3", title: "+44 7700 900318", meta: "UK · Mobile · SMS & Voice", value: "€1.20", valueDetail: "Dec 17" },
    { id: "n4", title: "+49 1521 0005412", meta: "DE · Mobile · SMS & Voice", value: "€1.95", valueDetail: "Dec 18" },
    { id: "n5", title: "+1 800 555 0119", meta: "US · Toll-free · SMS & Voice", value: "€1.25", valueDetail: "Dec 19" },
    { id: "n6", title: "+52 55 5555 0136", meta: "MX · Landline · Voice", value: "€2.16", valueDetail: "Dec 20" },
  ],
  footnote: "Next bill dates, in order",
  action: "All 168 numbers",
  itemMenu: [
    { id: "manage", label: "Manage", icon: Settings02Icon },
    { id: "cancel", label: "Cancel renewal", icon: Cancel01Icon },
  ],
}

/** Services and their state; an incident carries its View action. */
export const sampleStatus: ListProps = {
  title: "Platform status",
  subtitle: "From the platform status page, checked 2 minutes ago",
  action: "Subscribe",
  actionIcon: Notification01Icon,
  items: [
    { id: "s1", title: "SMS API", meta: "Operational", tone: "positive" },
    { id: "s2", title: "Messages API", meta: "WhatsApp delayed in EU-West since 09:12", tone: "warning", action: "View" },
    { id: "s3", title: "Voice API", meta: "Operational", tone: "positive" },
    { id: "s4", title: "Verify API", meta: "Operational", tone: "positive" },
    { id: "s5", title: "Video API", meta: "Operational", tone: "positive" },
    { id: "s6", title: "Dashboard", meta: "Operational", tone: "positive" },
  ],
}
