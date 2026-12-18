import type { IconSvgElement } from "@hugeicons/react"
import { Download04Icon } from "@hugeicons/core-free-icons"

/**
 * Every share-bar variant takes these props: one total split into parts on a single bar, a row per part
 * with its value and share, and a switch between cuts of the same total.
 */
export type SharePart = {
  label: string
  value: number
  /** The value as written in the row, e.g. "€3,410". */
  display: string
  /** One quiet line under the label. */
  note?: string
}

export type ShareView = {
  id: string
  /** Switch label, e.g. "By API". */
  label: string
  /** The view's total, formatted. A leading currency sign is set smaller, e.g. "€7,520". */
  total: string
  /** In order. The first part takes the accent. */
  parts: SharePart[]
}

/** One entry in the corner's ⋯ menu. */
export type ShareMenuItem = { id: string; label: string; detail?: string; icon?: IconSvgElement }

export type ShareBarProps = {
  title: string
  subtitle: string
  /** One or more cuts of the same total. With two or more, a switch picks between them; the first shows first. */
  views: ShareView[]
  /** Accessible name for the switch, e.g. "Cut spend". */
  viewsLabel?: string
  /** Entries for the ⋯ menu in the corner. No menu when left out. */
  menu?: ShareMenuItem[]
  /** Names the menu, e.g. "Spend"; its button reads "Spend options". */
  menuLabel?: string
  onMenu?: (id: string) => void
  /** A part's row was picked, e.g. to filter the page to it. */
  onPick?: (viewId: string, label: string) => void
  /** A caption under the total, e.g. "Spent so far this month". */
  totalCaption?: string
  /**
   * How far through the period the total is, for variants that draw the bar against the last period:
   * `previous` is the last period's total (the bar's full length), `elapsed` the share of the period gone,
   * 0 to 1, marked on the bar; `pace` and `paceNote` are the projected total and its change.
   */
  period?: { previous: number; previousLabel: string; elapsed: number; elapsedLabel: string; pace?: string; paceNote?: string }
}

export const sample: ShareBarProps = {
  title: "Spend this month",
  subtitle: "Dec 1–14, from the shared wallet",
  viewsLabel: "Cut spend",
  views: [
    {
      id: "api",
      label: "By API",
      total: "€7,520",
      parts: [
        { label: "SMS", value: 3410, display: "€3,410", note: "Carrier fees included" },
        { label: "Verify", value: 1320, display: "€1,320", note: "€0.0572 per success plus the messages each attempt sends" },
        { label: "Messages", value: 1180, display: "€1,180", note: "WhatsApp: Meta’s fee plus the platform’s, shown as one" },
        { label: "Voice", value: 940, display: "€940" },
        { label: "Numbers", value: 410, display: "€410", note: "168 numbers in 11 countries" },
        { label: "Video", value: 260, display: "€260", note: "Billed from the same wallet" },
      ],
    },
    {
      id: "subaccount",
      label: "By subaccount",
      total: "€7,520",
      parts: [
        { label: "Halden EU", value: 3980, display: "€3,980" },
        { label: "Halden US", value: 2110, display: "€2,110" },
        { label: "Main", value: 640, display: "€640" },
        { label: "Halden Support", value: 530, display: "€530" },
        { label: "Halden Video", value: 260, display: "€260", note: "€400 credit limit" },
      ],
    },
  ],
  menuLabel: "Spend",
  menu: [
    { id: "usage", label: "Download usage", detail: "CSV by email", icon: Download04Icon },
    { id: "pricing", label: "Download pricing", detail: ".xls", icon: Download04Icon },
  ],
}
