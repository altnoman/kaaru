import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { MobileHeader } from "./component"

/** A phone screen's top on the soft gray canvas. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <MobileHeader
        {...sample}
        title="Corvid Voice"
        subtitle="Funds cover renewals until Dec 22, then fall $2,140 short. Tier 3 · Prepaid, USD · 14 countries"
        action="Add funds"
      />
    </div>
  )
}

const styles = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: "100%",
    paddingBottom: 24,
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, sans-serif",
    fontSize: 14,
    letterSpacing: "0.005em",
  },
})
