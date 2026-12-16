/**
 * Every tag variant takes these props: a short label on top of content.
 * `kind`: "status" for a state badge ("Rotate soon"), "change" for a period-over-period chip
 * with an up or down arrow ("6.1%"), "callout" for a label pinned to a mark ("Peak 38.5K").
 */
export type TagProps = {
  label: string
  kind?: "status" | "change" | "callout"
  /** For "change": which way the figure moved. Defaults to "up". */
  direction?: "up" | "down"
  /** For "change": whether the move is good news, bad news or neither. Good news is marked. */
  tone?: "good" | "bad" | "neutral"
  /** For "status": the state the mark draws. Defaults by `tone`: good is "ok", bad is "stop", neutral is "watch". */
  status?: "ok" | "watch" | "stop" | "off"
}

export const sample = {
  label: "Rotate soon",
  kind: "status",
} satisfies TagProps

export const samples = [
  { label: "Rotate soon", kind: "status" },
  { label: "6.1%", kind: "change", direction: "up", tone: "good" },
  { label: "2.4%", kind: "change", direction: "down", tone: "bad" },
  { label: "Peak 38.5K", kind: "callout" },
] satisfies TagProps[]
