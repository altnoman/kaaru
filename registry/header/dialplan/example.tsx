import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Header } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The header on the soft gray canvas, as the source shows it: verdict in ink, the account's context in gray. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <Header
        {...sample}
        title="Corvid Voice"
        verdict="Funds cover renewals until Dec 22, then fall $2,140 short."
        subtitle="Tier 3 · Prepaid, USD · 14 countries"
        actions={[{ id: "funds", label: "Add funds", primary: true }]}
      />
    </div>
  )
}

const styles = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: "100%",
    paddingBlock: 28,
    paddingInline: { default: 24, [PHONE]: 16 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, sans-serif",
    fontSize: 14,
    letterSpacing: "0.005em",
  },
})
