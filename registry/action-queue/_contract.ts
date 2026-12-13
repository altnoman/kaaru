/**
 * Every action-queue variant takes these props: work grouped by who has to move. Each group can take one
 * action for all its rows at once ("Approve all 3"); a row can carry its own action instead ("Take").
 * Acting folds the action into its done label with an Undo, so a slip is one click to reverse.
 */
export type QueueChip = {
  text: string
  /** over = past its line or stuck, soon = needs someone soon, later = can wait. */
  tone: "over" | "soon" | "later"
}

export type QueueRow = {
  id: string
  /** What it is, in a few words. */
  title: string
  /** One quiet line: who, where, why. */
  meta?: string
  /** Who holds it. `null` means nobody has taken it yet; leave it out when owners don't apply. */
  person?: { name: string; avatar: string } | null
  chip?: QueueChip
  /** A figure beside the chip, already formatted, e.g. "$4,200". */
  amount?: string
  /** The row's own action, e.g. "Take". */
  action?: string
  /** Shown once the row (or its group) is done, e.g. "Yours" or "Approved". */
  doneLabel?: string
}

export type QueueGroup = {
  id: string
  /** Names who has to move and what is at stake, e.g. "3 port-ins to approve · $12,480". */
  title: string
  /** One action for every row in the group, e.g. "Approve all 3". */
  action?: string
  /** Shown in place of the action once taken, e.g. "Chased at 10:42". */
  doneLabel?: string
  rows: QueueRow[]
}

export type ActionQueueProps = {
  title: string
  /** A short count or note beside the title, e.g. "5 items". */
  note?: string
  groups: QueueGroup[]
  /** Label of the undo control. Defaults to "Undo". */
  undoLabel?: string
  /** Called when a group action (rowId undefined) or a row action runs. */
  onAction?: (groupId: string, rowId?: string) => void
}

export const sample: ActionQueueProps = {
  title: "Waiting on you",
  note: "6 items",
  groups: [
    {
      id: "approve",
      title: "3 port-ins to approve · $12,480",
      action: "Approve all 3",
      doneLabel: "All 3 approved",
      rows: [
        {
          id: "pi-2291",
          title: "Port 120 numbers to SIP trunk",
          meta: "Checked by Faisal Rahman · Northwind Retail",
          person: { name: "Faisal Rahman", avatar: "/avatars/faisal.svg" },
          amount: "$6,240",
          chip: { text: "Over by 25 min", tone: "over" },
          doneLabel: "Approved",
        },
        {
          id: "pi-2294",
          title: "Port 48 numbers, toll-free block",
          meta: "Checked by Ravi Menon · Harbor Freight Co.",
          person: { name: "Ravi Menon", avatar: "/avatars/arjun.svg" },
          amount: "$3,960",
          chip: { text: "40 min left", tone: "soon" },
          doneLabel: "Approved",
        },
        {
          id: "pi-2302",
          title: "Port 12 numbers, main office",
          meta: "Checked by Omar Siddiqui · Lumen Dental",
          person: { name: "Omar Siddiqui", avatar: "/avatars/ahmad.svg" },
          amount: "$2,280",
          chip: { text: "3 h 10 min left", tone: "later" },
          doneLabel: "Approved",
        },
      ],
    },
    {
      id: "open",
      title: "1 port-in nobody has taken",
      rows: [
        {
          id: "pi-2310",
          title: "Port 300 numbers, contact center",
          meta: "Brightline Insurance",
          person: null,
          chip: { text: "1 h 5 min left", tone: "soon" },
          action: "Take",
          doneLabel: "Yours",
        },
      ],
    },
    {
      id: "carrier-a",
      title: "Meridian Telecom",
      action: "Chase",
      doneLabel: "Chased at 10:42",
      rows: [
        { id: "doc-1", title: "Letter of authorization not signed", meta: "For the 120-number port to SIP trunk", chip: { text: "Over by 2 h", tone: "over" } },
        { id: "doc-2", title: "Latest bill missing the account number", meta: "For the toll-free block", chip: { text: "5 h left", tone: "later" } },
      ],
    },
  ],
  undoLabel: "Undo",
}
