import * as stylex from "@stylexjs/stylex"

import type { ListProps } from "../_contract"
import { List } from "./component"

const PHONE = "@media (max-width: 860px)"

/** Needs attention, as the source lists it: two urgent items, then three to look at. */
const data: ListProps = {
  title: "Needs attention",
  subtitle: "5 open, 2 urgent",
  items: [
    { id: "a1", title: "The card that pays Auto Top-Up expires on Dec 31", meta: "Visa ending 4417", action: "Update card", tone: "critical" },
    { id: "a2", title: "“Appointment reminders” has sent nothing for 52 days", meta: "10DLC campaign", action: "Open campaign", tone: "critical" },
    { id: "a3", title: "Calls per second hit the limit 14 times today", meta: "Lakeside Dental", action: "See limits", tone: "warning" },
    { id: "a4", title: "18 numbers are at attestation C", meta: "Elm Street Dental", action: "Request attestation", tone: "warning" },
    { id: "a5", title: "“New patient intake” is in review", meta: "Harbor Pediatric Dentistry", action: "View campaign", tone: "warning" },
  ],
  itemMenu: [
    { id: "snooze", label: "Snooze for a day" },
    { id: "mute", label: "Mute this kind" },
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
