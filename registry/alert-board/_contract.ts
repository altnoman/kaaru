/**
 * Every alert-board variant takes these props: open alerts, each told by a small picture instead of a
 * sentence. Urgent items lead as wide bands, the rest sit in a row of small tiles, and each has one action.
 * Pressing an item opens its detail; its action goes where the fix is.
 */
export type AlertFact = { label: string; value: string }

export type AlertPicture =
  /** Blocked traffic per time slot since the pattern started, one lane per blocked range (e.g. "+880"). */
  | { kind: "hourly"; values: number[]; lanes: string[] }
  /**
   * Days from today to what fails: the payment card involved and the stops on the way. `day` counts from
   * today (0). The card's `network` defaults to "VISA".
   */
  | {
      kind: "timeline"
      card: { last4: string; expires: string; network?: string }
      stops: { date: string; label: string; day: number; state: "now" | "ok" | "end" | "fail" }[]
    }
  /** A rate out of 100 that fell from one value to another. */
  | { kind: "drop"; from: number; to: number; fromLabel: string }
  /** Items held at one step of an approval track; `current` is the index of the step they wait at. */
  | { kind: "steps"; count: number; unit: string; steps: string[]; current: number }
  /**
   * An age against the age it should be renewed at. `overdueLabel` defaults to
   * "<value − limit> months overdue".
   */
  | { kind: "age"; value: number; limit: number; unit: string; limitLabel: string; overdueLabel?: string }
  /** Weeks of cost against the funds left before each; where cost runs past the funds it is hatched. */
  | { kind: "weeks"; weeks: { cost: number; funds: number }[] }
  /** Totals per slot (e.g. per hour) against a limit line; the part above the limit is hatched. */
  | { kind: "bars"; values: number[]; limit: number }
  /** One dot per thing counted, stacked from the bottom; past the grid it reads as full. */
  | { kind: "dots"; n: number }
  /** A share of a limit, 0 to 100, as a half-ring. */
  | { kind: "meter"; pct: number }
  /** The payment card involved, by its last four digits. */
  | { kind: "card"; last4: string }
  /** Two versions on a timeline, e.g. the one in use and the latest, the gap between them dotted. */
  | { kind: "versions"; from: string; to: string }

export type AlertBoardItem = {
  id: string
  title: string
  /** The full sentence: read out with the title and shown wherever the item opens. */
  detail: string
  /** The one action, e.g. "Review block". */
  action: string
  /** High items lead as wide bands; the rest sit in a row of small tiles. */
  level: "high" | "normal"
  /** A short name for a small tile, where the full title would not fit. Defaults to the title. */
  short?: string
  /** Two figures that carry the item at a glance, beside a wide band's picture where the variant draws them. */
  facts?: [AlertFact, AlertFact]
  picture?: AlertPicture
  /** When it bites, as a short label, e.g. "Dec 22", "Now", "Last 24 h". Variants that draw it put it in a pill. */
  when?: string
  /** The stake as one figure and its caption, e.g. { value: "$2,140", caption: "short" }. */
  stake?: { value: string; caption: string }
}

export type AlertBoardProps = {
  title: string
  subtitle: string
  /** Word after the live count at the end of the subtitle, e.g. "open" gives "· 5 open". Leave out to show the subtitle alone. */
  countLabel?: string
  items: AlertBoardItem[]
  /** Accessible name for the row of tiles; the count is added, e.g. "Also open" gives "Also open: 3". Defaults to "Also open". */
  tilesLabel?: string
  /** Shown when there are no items. Defaults to "Nothing needs you right now." */
  emptyLabel?: string
  /** Called with the item id when the item itself is pressed. */
  onOpen?: (id: string) => void
  /** Called with the item id when its action is pressed. */
  onAction?: (id: string) => void
  /** Called with the item id when it is snoozed from its menu, in variants that offer snoozing. */
  onSnooze?: (id: string) => void
  /** Called with the item id to send it to a teammate; variants with an item menu add the entry when set. */
  onShare?: (id: string) => void
}

export const sample: AlertBoardProps = {
  title: "Needs attention",
  subtitle: "What the API platform only sends by email today",
  countLabel: "open",
  tilesLabel: "Also open",
  emptyLabel: "Nothing needs you right now.",
  items: [
    {
      id: "fraud-block",
      title: "Fraud screening blocked 1,284 SMS to +880 and +92 ranges",
      detail: "An artificial traffic pattern on the Halden EU sign-up flow since 06:40. €312 saved so far; the senders are paused.",
      action: "Review block",
      level: "high",
      facts: [
        { label: "Blocked", value: "1,284" },
        { label: "Saved so far", value: "€312" },
      ],
      picture: { kind: "hourly", values: [10, 24, 48, 72, 96, 110, 124, 130, 118, 104, 96, 88, 80, 70, 62, 52], lanes: ["+880", "+92"] },
    },
    {
      id: "reload-card",
      title: "The auto reload card expires on Dec 31",
      detail: "Visa ending 4421 pays every reload. At today’s burn the next reload lands around Dec 20, and the one after that would fail.",
      action: "Update card",
      level: "high",
      facts: [
        { label: "Next reload", value: "Dec 20" },
        { label: "Card expires", value: "Dec 31" },
      ],
      picture: {
        kind: "timeline",
        card: { last4: "4421", expires: "12/26", network: "VISA" },
        stops: [
          { date: "Today", label: "Dec 14", day: 0, state: "now" },
          { date: "Dec 20", label: "Reload", day: 6, state: "ok" },
          { date: "Dec 31", label: "Card expires", day: 17, state: "end" },
          { date: "Jan 5", label: "Reload fails", day: 22, state: "fail" },
        ],
      },
    },
    {
      id: "sms-success",
      title: "SMS success to Vodafone Egypt fell to 71%",
      detail: "Down from 93% last week. Most failures are Rejected with code 15 (illegal sender address).",
      action: "Open SMS logs",
      level: "normal",
      short: "Vodafone Egypt SMS success",
      picture: { kind: "drop", from: 93, to: 71, fromLabel: "last week" },
    },
    {
      id: "10dlc",
      title: "3 US numbers waiting on 10DLC campaign approval",
      detail: "Texts from these long codes are held until the “Account alerts” campaign is approved.",
      action: "View campaign",
      level: "normal",
      short: "US numbers held for 10DLC",
      picture: { kind: "steps", count: 3, unit: "numbers held", steps: ["Submitted", "In review", "Approved"], current: 1 },
    },
    {
      id: "secret-age",
      title: "API secret 1 is 14 months old",
      detail: "Halden US still signs requests with it. Switch to secret 2 first, then rotate, to avoid downtime.",
      action: "Rotate secret",
      level: "normal",
      short: "API secret 1 age",
      picture: { kind: "age", value: 14, limit: 12, unit: "months old", limitLabel: "Rotate at 12", overdueLabel: "2 months overdue" },
    },
  ],
}
