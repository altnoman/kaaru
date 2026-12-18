import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { CapacityBars } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The chart on Dialplan's luminous gray canvas, at the width it takes on the page. */
export default function Example() {
  return (
    <div {...stylex.props(s.page)}>
      <div {...stylex.props(s.col)}>
        <CapacityBars {...sample} />
      </div>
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
  col: { display: "grid", width: { default: 690, [PHONE]: "100%" }, maxWidth: "100%" },
})
