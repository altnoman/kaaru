import * as stylex from "@stylexjs/stylex"

import { sampleService } from "../_contract"
import { List } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The right column of the page, on the soft gray canvas. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.slot)}>
        <List {...sampleService} defaultOpen />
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
    alignItems: "flex-start",
    paddingBlock: 24,
    paddingInline: { default: 24, [PHONE]: 16 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, sans-serif",
    fontSize: 14,
    letterSpacing: "0.005em",
    fontFeatureSettings: "'tnum' 1",
  },
  slot: { width: "100%", maxWidth: 340, minWidth: 0, display: "flex" },
})
