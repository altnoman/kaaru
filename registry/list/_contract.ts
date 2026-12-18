import type { IconSvgElement } from "@hugeicons/react"
import {
  Add01Icon,
  Cancel01Icon,
  Download01Icon,
  Exchange01Icon,
  Notification01Icon,
  Route01Icon,
  Settings02Icon,
  SmartPhone01Icon,
} from "@hugeicons/core-free-icons"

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
  /** How many things the row is about, e.g. 63 numbers. Variants that draw it show it as a picture and a badge. */
  count?: number
  /** A glyph for the row, for variants that draw an icon tile. */
  icon?: IconSvgElement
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
  /** One headline count above the rows, e.g. 2,418 active numbers. */
  lead?: { value: string; label: string }
  /** Whether the list starts open, for variants that fold. Each such variant picks its own default. */
  defaultOpen?: boolean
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

/** Number health: a headline count, then every state with its count, zero included. */
export const sampleHealth: ListProps = {
  title: "Number health",
  subtitle: "118 numbers need a look · Every count shows, including zero",
  lead: { value: "2,418", label: "Active: in 14 countries" },
  items: [
    { id: "expiring", title: "Expiring in 7 days", meta: "63 numbers, renewal turned off", count: 63, tone: "warning" },
    { id: "expired", title: "Expired, blocking soon", meta: "4 numbers, blocked Dec 19", count: 4, tone: "critical" },
    { id: "registration", title: "Awaiting registration", meta: "37 numbers (UK 29, Germany 8)", count: 37, tone: "warning" },
    { id: "unconfigured", title: "Not configured", meta: "12 numbers with no inbound trunk", count: 12, tone: "warning" },
    { id: "rejected", title: "Rejected verifications", meta: "2 in the last 7 days", count: 2, tone: "critical" },
    { id: "orders", title: "Pending orders", meta: "3 orders, $412, waiting on stock", count: 3, tone: "neutral" },
    { id: "blocked", title: "Voice OUT trunks blocked", meta: "None in the last 24 hours", count: 0, tone: "positive" },
  ],
}

/** Open ports in and out: each with its stage, a note, and its action when it waits on you. */
export const samplePorting: ListProps = {
  title: "Porting",
  subtitle: "6 open · Every open port in and out, with its stage and FOC date",
  groupsLabel: "Show ports",
  action: "Create new porting request",
  items: [
    { id: "PR-20871", title: "PR-20871 · Germany", meta: "Mobile carrier · Changes required", detail: "Rejected: LOA signature doesn’t match the account holder", count: 42, tone: "critical", action: "Resubmit", group: "Port in" },
    { id: "PO-1187", title: "PO-1187 · Netherlands", meta: "To another carrier · Port out, confirm", detail: "Confirm or reject by Dec 17", count: 3, tone: "warning", action: "Review", group: "Port out" },
    { id: "PR-20844", title: "PR-20844 · United Kingdom", meta: "Incumbent carrier · Customer action required", detail: "Upload a carrier invoice dated in the last 30 days", count: 120, tone: "neutral", group: "Port in" },
    { id: "PR-20812", title: "PR-20812 · Sweden", meta: "Mobile carrier · FOC date set · FOC date Dec 18", detail: "Ports at 06:00 CET", count: 18, tone: "neutral", group: "Port in" },
    { id: "PR-20790", title: "PR-20790 · United States", meta: "Fixed-line carrier · FOC date set · FOC date Dec 22", detail: "Ports at 09:00 ET", count: 260, tone: "neutral", group: "Port in" },
    { id: "PR-20903", title: "PR-20903 · Belgium", meta: "Regional carrier · In review", detail: "Submitted Dec 13", count: 6, tone: "neutral", group: "Port in" },
  ],
}

/** The shortcuts people use most, each with what it covers. */
export const sampleLinks: ListProps = {
  title: "Quick links",
  subtitle: "5 shortcuts",
  items: [
    { id: "dids", title: "Add new DIDs", meta: "Geographic, national, toll-free and UIFN in 90+ countries", icon: SmartPhone01Icon },
    { id: "channels", title: "Add new channels", meta: "Standard pool, $15 a channel a month, prorated", icon: Add01Icon },
    { id: "port", title: "Create new porting request", meta: "Free, in every country we cover", icon: Exchange01Icon },
    { id: "trunks", title: "Create new trunks", meta: "Inbound or outbound", icon: Route01Icon },
    { id: "pricelist", title: "Download price list", meta: "Tier 3, updated Dec 1", icon: Download01Icon },
  ],
}

/** Each service and its state; the one with an issue reads in ink. */
export const sampleService: ListProps = {
  title: "Service status",
  subtitle: "1 issue · Checked 2 minutes ago",
  items: [
    { id: "voice-in", title: "Voice IN", meta: "Operational", tone: "positive" },
    { id: "voice-out", title: "Voice OUT", meta: "Operational", tone: "positive" },
    { id: "sms", title: "SMS", meta: "Delayed delivery to Brazil", tone: "warning" },
    { id: "api", title: "REST API 3", meta: "Operational", tone: "positive" },
    { id: "porting", title: "Porting desk", meta: "Replies within 1 business day", tone: "positive" },
  ],
}
