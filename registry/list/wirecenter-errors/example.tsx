import * as stylex from "@stylexjs/stylex"

import type { ListProps } from "../_contract"
import { List } from "./component"

const PHONE = "@media (max-width: 860px)"

/** Error codes that matter: meaning first, code and product under it, count and change at the end. */
const data: ListProps = {
  title: "Errors to look at",
  subtitle: "Most frequent error codes, last 30 days, with the change from the 30 days before",
  action: "Export CSV",
  groupsLabel: "Product",
  items: [
    { id: "486", title: "Busy here: the callee was on another call", meta: "486", group: "Voice", value: "1,240", valueDetail: "−4%" },
    { id: "30007", title: "Carrier filtered the message", meta: "30007", group: "Messaging", value: "412", valueDetail: "+38%" },
    { id: "30003", title: "Handset unreachable", meta: "30003", group: "Messaging", value: "298", valueDetail: "+2%" },
    { id: "fn-timeout", title: "Function “book_appointment” took longer than 10 s", meta: "Agent function timeout", group: "AI agents", value: "186", valueDetail: "+12%" },
    { id: "408", title: "Request timeout: no answer from the far end", meta: "408", group: "Voice", value: "96", valueDetail: "−21%" },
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
  slot: { width: "100%", maxWidth: 1045, minWidth: 0, display: "flex" },
})
