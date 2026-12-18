import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { KpiBand } from "./component"

const PHONE = "@media (max-width: 860px)"

const ranges = [
  { id: "24h", label: "Last 24 hours", short: "24 hours" },
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
  { id: "90d", label: "90 days" },
]

/** The card on Dialplan's luminous gray canvas, with the page's date range switch in its corner. */
export default function Example() {
  return (
    <div {...stylex.props(s.page)}>
      <KpiBand {...sample} ranges={ranges} />
    </div>
  )
}

const s = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    minWidth: 0,
    padding: { default: 24, [PHONE]: 16 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
  },
})
