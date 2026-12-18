import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Meter } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.card)}>
        <Meter label="Funds before Dec 22–28" value={6700} max={8840} reading="$6,700 of $8,840" caption="covered" />
      </div>
      <div {...stylex.props(styles.card)}>
        <Meter {...sample} />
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
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: 16,
    paddingBlock: 32,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, -apple-system, sans-serif",
  },
  card: { boxSizing: "border-box", width: 400, maxWidth: "100%", padding: 20, borderRadius: 20, backgroundColor: "#FFFFFF" },
})
