/**
 * Every kpi-band variant takes these props: several headline numbers in one titled card, each with its
 * change, what it was, and a small picture of what the number is.
 */
export type BandPicture =
  /** Recent values, oldest first, drawn as a small trend that ends in a dot. */
  | { kind: "trend"; values: number[] }
  /** A rate now and where the previous period ended, both from 0 to 100, on a 0-to-100 scale. */
  | { kind: "rate"; value: number; previous: number }
  /** What the number is made of, largest first, drawn as one bar split into parts. */
  | { kind: "parts"; parts: { label: string; value: number }[] }

export type BandItem = {
  id: string
  label: string
  /** One quiet line under the label, e.g. "Delivered ÷ submitted". */
  note?: string
  /** The figure, formatted. A leading currency sign or a trailing unit is set smaller: "€16,240", "95.9%", "1.3M". */
  value: string
  /** Change against the previous period, in percent. Positive is up. */
  delta: number
  /** Whether "up" is good for this number (false for spend or failures). Defaults to true. */
  upIsGood?: boolean
  /** What the change is measured against, e.g. "was €15,310". */
  comparison: string
  picture?: BandPicture
}

export type KpiBandProps = {
  title: string
  subtitle: string
  items: BandItem[]
  /** Date ranges offered as a switch in the corner. The items are the caller's to swap when one is picked. */
  ranges?: { id: string; label: string; short?: string }[]
  /** The picked range's id. Leave out to let the component keep its own choice, starting with the first. */
  range?: string
  onRangeChange?: (id: string) => void
  /** Accessible name for the range switch. Defaults to "Date range". */
  rangesLabel?: string
}

export const sample: KpiBandProps = {
  title: "Key numbers",
  subtitle: "Every API on the account, for the selected range and scope · 30 days, All accounts",
  items: [
    {
      id: "spend",
      label: "Spend",
      value: "€16,240",
      delta: 6.07,
      upIsGood: false,
      comparison: "was €15,310",
      picture: {
        kind: "parts",
        parts: [
          { label: "SMS", value: 3410 },
          { label: "Verify", value: 1320 },
          { label: "Messages", value: 1180 },
          { label: "Voice", value: 940 },
          { label: "Numbers", value: 410 },
          { label: "Video", value: 260 },
        ],
      },
    },
    {
      id: "messages",
      label: "Messages sent",
      note: "SMS plus Messages (WhatsApp, RCS, Viber)",
      value: "1.3M",
      delta: 5.1,
      comparison: "was 1.3M",
      picture: {
        kind: "trend",
        values: [
          30308, 44727, 41638, 40238, 42280, 42181, 27761, 28913, 45290, 44851, 43198, 44959, 45961, 29638, 28460, 43488, 44198,
          42345, 43813, 47495, 32595, 30953, 45853, 47014, 44044, 42200, 44945, 32178, 31019, 45868,
        ],
      },
    },
    {
      id: "sms-success",
      label: "SMS success rate",
      note: "Delivered ÷ submitted",
      value: "95.9%",
      delta: 0.52,
      comparison: "was 95.4%",
      picture: { kind: "rate", value: 95.9, previous: 95.4 },
    },
    {
      id: "verify",
      label: "Verify conversion",
      note: "Verified ÷ requests",
      value: "85.6%",
      delta: 2.03,
      comparison: "was 83.9%",
      picture: { kind: "rate", value: 85.6, previous: 83.9 },
    },
    {
      id: "voice",
      label: "Voice minutes",
      value: "78,300",
      delta: -3.27,
      comparison: "was 80,950",
      picture: {
        kind: "trend",
        values: [
          1632, 2475, 2620, 2457, 2417, 2710, 1948, 1805, 2616, 2808, 2677, 2417, 2533, 1894, 1808, 2548, 2832, 2953, 2716, 2663, 1976,
          1909, 2494, 2609, 2867, 2779, 2682, 2034, 2126, 2809,
        ],
      },
    },
    {
      id: "video",
      label: "Video minutes",
      note: "Participant-minutes",
      value: "4,120",
      delta: 11.65,
      comparison: "was 3,690",
      picture: {
        kind: "trend",
        values: [92, 126, 138, 148, 139, 133, 98, 98, 127, 128, 142, 141, 133, 99, 107, 145, 135, 144, 146, 132, 92, 103, 150, 141, 149, 160, 149, 95, 101, 150],
      },
    },
  ],
}
