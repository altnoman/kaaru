/**
 * Every capacity-strip variant takes these props: the units owned (channels, seats, lines) drawn as one
 * strip of ticks, each a fixed number of units, colored by the part it belongs to, a row per part,
 * what failed for lack of capacity, and the actions to assign or add more.
 */
export type CapacityStripPart = {
  label: string
  value: number
  /** One quiet line under the label. */
  note?: string
}

export type CapacityStripView = {
  id: string
  /** Switch label, e.g. "By use". */
  label: string
  /** In order along the strip. */
  parts: CapacityStripPart[]
}

export type CapacityStripProps = {
  title: string
  subtitle: string
  /** One or more cuts of the same units. With two or more, a switch picks between them; the first shows first. */
  views: CapacityStripView[]
  /** Accessible name for the switch, e.g. "Group channels". */
  viewsLabel?: string
  /** Units owned. Defaults to the sum of the shown view's parts. */
  total?: number
  /** Units per tick. Defaults to 10. */
  perTick?: number
  /** Words after the total, e.g. "channels, one tick for every ten". */
  totalCaption?: string
  /** The label of the part nothing runs on, e.g. "Unassigned"; variants draw it pale. */
  idleLabel?: string
  /** What failed for lack of capacity: a count and what it counts, e.g. "calls failed for lack of capacity, last 24 hours". */
  failures?: { value: number; label: string }
  onFailures?: () => void
  /** Label of the action that hands out the idle units, e.g. "Assign"; the idle count follows it. Shown while the idle part has units. */
  assignLabel?: string
  onAssign?: () => void
  /** Label of the action that buys more, e.g. "Add channels". */
  addLabel?: string
  onAdd?: () => void
  /** A footnote under the actions. */
  note?: string
}

export const sample: CapacityStripProps = {
  title: "Channels",
  subtitle: "The 380 flat-rate channels by how they’re used, and what failed for lack of them",
  viewsLabel: "Group channels",
  total: 380,
  perTick: 10,
  totalCaption: "channels, one tick for every ten",
  idleLabel: "Unassigned",
  views: [
    {
      id: "use",
      label: "By use",
      parts: [
        { label: "Shared", value: 260, note: "3 capacity groups, peak 288 today" },
        { label: "Dedicated", value: 96, note: "Assigned to 48 numbers" },
        { label: "Unassigned", value: 24, note: "Bought, not assigned to any number or group" },
      ],
    },
    {
      id: "pool",
      label: "By pool",
      parts: [
        { label: "Standard", value: 300, note: "Renews Dec 24" },
        { label: "Extended", value: 56, note: "Renews Jan 8" },
        { label: "Custom", value: 24, note: "Renews Jan 8" },
      ],
    },
  ],
  failures: { value: 412, label: "calls failed for lack of capacity, last 24 hours" },
  assignLabel: "Assign",
  addLabel: "Add channels",
  note: "Metered overflow: 100-channel pay-per-minute group, $0.01 a minute, peak 31 today",
}
