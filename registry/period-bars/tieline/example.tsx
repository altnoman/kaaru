import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { PeriodBars } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The glass card on Tieline's page: the warm canvas with its faint sky, lilac and aqua light, at the page's gutters. */
export default function Example() {
  return (
    <div {...stylex.props(s.page)}>
      <PeriodBars {...sample} />
    </div>
  )
}

const s = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    display: "grid",
    padding: { default: 32, [PHONE]: 16 },
    backgroundColor: "#F5F4EE",
    backgroundImage:
      "radial-gradient(50% 45% at 8% 70%, rgba(140, 206, 246, 0.3), transparent 70%), radial-gradient(45% 45% at 95% 92%, rgba(186, 170, 246, 0.3), transparent 70%), radial-gradient(35% 35% at 55% 45%, rgba(160, 226, 236, 0.18), transparent 70%)",
    color: "#0E0E0C",
  },
})
