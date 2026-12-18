import type { IconSvgElement } from "@hugeicons/react"

/** Every table variant takes these props. */
export type TableColumn = {
  key: string
  label: string
  kind?: "text" | "number" | "status" | "muted"
  /** How a number cell reads: "int" → 18,420, "pct" → 67.1%, "usd" → $13,480. Variants that format numbers use it. */
  format?: "int" | "pct" | "usd"
  /** A short lowercase name written under the value on phone rows, e.g. "calls". */
  short?: string
  /** Write the value in short form on phone rows, e.g. 318.4K. */
  compact?: boolean
}

export type TableStatus = "positive" | "warning" | "critical" | "neutral"

export type TableRow = Record<string, string | number> & { id: string }

export type TableProps = {
  title: string
  subtitle: string
  columns: TableColumn[]
  rows: TableRow[]
  /** Maps a status cell's text to its tone. */
  statusTone?: Record<string, TableStatus>
  /** A button in the card's corner, e.g. "New Subproject". */
  action?: string
  actionIcon?: IconSvgElement
  onAction?: () => void
  /** Shows a search over the first column, with this placeholder. */
  searchPlaceholder?: string
  /** A column whose value is written under the first cell instead of in its own column, e.g. the type. */
  detailKey?: string
  /** The column a phone row shows at its end, e.g. spend. Defaults to the last number column. */
  summaryKey?: string
  /** The first cell's name was pressed, e.g. to scope the page to that row. */
  onRowPick?: (id: string) => void
  /** Options in every row's ⋯ menu. No ⋯ when left out. */
  rowMenu?: { id: string; label: string }[]
  onRowMenu?: (rowId: string, optionId: string) => void
  /** Where sorting starts, for variants whose headers sort. */
  sort?: { key: string; dir: "asc" | "desc" }
  /** Rows shown before a "Show all" link. All rows when left out. */
  limit?: number
  /** A row field written under the name on phone rows, e.g. "140 channels · ASR 67.1%". Not a column. */
  metaKey?: string
  /** Column keys offered as a sort switch on the phone. */
  phoneSort?: string[]
  /** Opens one row, e.g. its detail sheet. */
  onRowOpen?: (id: string) => void
}

export const sample: TableProps = {
  title: "Recent calls",
  subtitle: "Updated a minute ago",
  columns: [
    { key: "caller", label: "Caller" },
    { key: "line", label: "Line" },
    { key: "time", label: "Time", kind: "muted" },
    { key: "status", label: "Status", kind: "status" },
    { key: "duration", label: "Duration", kind: "number" },
  ],
  rows: [
    { id: "1", caller: "+1 415 555 0198", line: "Sales", time: "10:42", status: "Answered", duration: "6:12" },
    { id: "2", caller: "Omar Siddiqui", line: "Support", time: "10:37", status: "In queue", duration: "1:48" },
    { id: "3", caller: "+44 20 7946 0321", line: "Main line", time: "10:21", status: "Answered", duration: "12:04" },
    { id: "4", caller: "Daniel Okafor", line: "Billing", time: "10:09", status: "Voicemail", duration: "0:42" },
    { id: "5", caller: "+1 646 555 0117", line: "Sales", time: "09:58", status: "Missed", duration: "0:00" },
    { id: "6", caller: "Ravi Menon", line: "Support", time: "09:44", status: "Answered", duration: "4:37" },
  ],
  statusTone: { Answered: "positive", "In queue": "neutral", Voicemail: "warning", Missed: "critical" },
}
