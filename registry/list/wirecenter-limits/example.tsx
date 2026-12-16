import * as stylex from "@stylexjs/stylex"

import type { ListProps } from "../_contract"
import { List } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The limits that would stop traffic before the balance does, closest to the limit first. */
const data: ListProps = {
  title: "Space status and limits",
  subtitle: "The state of the space and the limits that would stop traffic before the balance does",
  items: [
    { id: "l1", title: "Space", meta: "Active · paid account since Mar 2025", tone: "positive" },
    { id: "l2", title: "Calls per second", meta: "Peak 10 of 10 today (Lakeside Dental, 09:00)", tone: "critical", progress: 100 },
    { id: "l3", title: "10DLC campaigns", meta: "5 live · 1 in review · 1 idle 52 days", tone: "warning" },
    { id: "l4", title: "Concurrent calls", meta: "184 of 500 now · peak 342 today", tone: "positive", progress: 68 },
    { id: "l5", title: "Messages per second", meta: "Peak 22 of 75 today", tone: "positive", progress: 29 },
    { id: "l6", title: "Auto Top-Up", meta: "On · required while resources are active", tone: "positive" },
    { id: "l7", title: "Trial limits", meta: "None · trial ended Mar 2025", tone: "neutral" },
  ],
}

/** The page below the first screen: the mint canvas with its faint dot grid. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.slot)}>
        <List {...data} />
      </div>
    </div>
  )
}

const styles = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: "100%",
    display: "flex",
    justifyContent: "flex-start",
    paddingBlock: 24,
    paddingInline: { default: 24, [PHONE]: 16 },
    backgroundColor: "#ECEFEC",
    backgroundImage: "radial-gradient(circle at 1px 1px, #D3D9D4 1px, transparent 1.4px)",
    backgroundSize: "16px 16px",
    color: "#10161A",
    fontFamily: "var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1",
  },
  slot: { width: "100%", maxWidth: 332, minWidth: 0, display: "flex" },
})
