import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { CapacityStrip } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The card in Dialplan's 330 px left column, on the page's luminous gray canvas. */
export default function Example() {
  return (
    <div {...stylex.props(s.page)}>
      <div {...stylex.props(s.col)}>
        <CapacityStrip {...sample} />
      </div>
    </div>
  )
}

const s = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: "100%",
    padding: { default: 24, [PHONE]: 16 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    fontFamily: "Outfit, ui-sans-serif, system-ui, -apple-system, sans-serif",
  },
  col: { width: { default: 330, [PHONE]: "100%" }, maxWidth: "100%" },
})
