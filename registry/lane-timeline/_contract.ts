/** Every lane-timeline variant takes these props: a few lanes on one time axis, with joins and grace periods. */
export type Lane = {
  id: string
  label: string
  detail?: string
  status: "on" | "late" | "missed" | "done"
  /** When the lane was expected to start, in minutes from the range start. */
  start: number
  /** When it actually joined, if it did. */
  joinedAt?: number
  /** When it left, if it has. */
  leftAt?: number
  /** Until when a late join is still fine. */
  graceUntil?: number
  /** Which side of the call the lane is; tells two kinds of lanes apart by color. */
  tone?: "primary" | "secondary"
  /** Free-text status shown in place of the status label, e.g. "Joined 12 min late". */
  statusText?: string
  /** Names this lane's grace period in the legend, e.g. "Carrier grace 10 min". */
  graceLabel?: string
}

export type LaneTimelineProps = {
  title: string
  subtitle: string
  /** The time axis, in minutes. */
  range: { from: number; to: number }
  ticks: { at: number; label: string }[]
  /** Where "now" is on the axis. */
  now?: number
  lanes: Lane[]
  statusLabels: { on: string; late: string; missed: string; done: string }
  /**
   * Extra marks for variants that keep a plain look by default: the hatch for time owed past grace, the
   * dot where a lane left, and the now line. Variants that always draw them ignore this.
   */
  marks?: { owed?: boolean; leave?: boolean; now?: boolean }
}

export const sample: LaneTimelineProps = {
  title: "Escalation bridge",
  subtitle: "Who joined the 2:00 pm incident call, and when",
  range: { from: 0, to: 60 },
  ticks: [
    { at: 0, label: "2:00" },
    { at: 15, label: "2:15" },
    { at: 30, label: "2:30" },
    { at: 45, label: "2:45" },
    { at: 60, label: "3:00" },
  ],
  now: 38,
  lanes: [
    { id: "host", label: "Faisal Rahman", detail: "Host", status: "on", start: 0, joinedAt: 0, tone: "primary", statusText: "On time" },
    { id: "carrier", label: "Carrier NOC", detail: "Upstream carrier", status: "late", start: 0, joinedAt: 12, graceUntil: 10, tone: "secondary", statusText: "Joined 12 min late", graceLabel: "Carrier grace 10 min" },
    { id: "eng", label: "Omar Siddiqui", detail: "On-call engineer", status: "done", start: 5, joinedAt: 6, leftAt: 31, graceUntil: 15, tone: "primary", statusText: "Left at 2:31", graceLabel: "Engineer grace 10 min" },
    { id: "lead", label: "Ravi Menon", detail: "Team lead", status: "missed", start: 15, graceUntil: 25, tone: "primary", statusText: "Not joined, 23 min past start", graceLabel: "Team lead grace 10 min" },
  ],
  statusLabels: { on: "On the call", late: "Joined late", missed: "Not joined", done: "Left" },
}
