import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { RangeSlider } from "./component"

const PHONE = "@media (max-width: 860px)"
/** The white wash Tieline's Traffic card takes from the top left, over the warm page. */
const WASH = "linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(255, 255, 255, 0.32) 25%, rgba(255, 255, 255, 0) 55%)"

/** The brush as it sits at the foot of Tieline's Traffic card: 411px across inside 20px card padding. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.card)}>
        <RangeSlider {...sample} />
      </div>
    </div>
  )
}

const styles = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    maxWidth: { default: 515, [PHONE]: "none" },
    minWidth: 0,
    padding: { default: 32, [PHONE]: 16 },
    backgroundColor: "#F5F4EE",
    color: "#0E0E0C",
  },
  card: {
    boxSizing: "border-box",
    paddingBlock: 18,
    paddingInline: { default: 20, [PHONE]: 18 },
    borderRadius: 22,
    backgroundImage: WASH,
  },
})
