import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Card } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.slot)}>
        <Card title={sample.title} subtitle={sample.subtitle} action={sample.action}>
          <p {...stylex.props(styles.figure)}>
            87.6<sup {...stylex.props(styles.unit)}>%</sup>
          </p>
          <p {...stylex.props(styles.note)}>{sample.note}</p>
        </Card>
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
    padding: { default: 24, [PHONE]: 16 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, -apple-system, sans-serif",
  },
  slot: { display: "flex", width: "100%", maxWidth: 380 },
  figure: { margin: 0, fontSize: 40, fontWeight: 300, letterSpacing: "-0.035em", lineHeight: 1, fontVariantNumeric: "tabular-nums" },
  unit: { fontSize: 11, fontWeight: 400, verticalAlign: "top", position: "relative", top: "0.15em", marginLeft: 3, letterSpacing: 0, color: "#6B6B68" },
  note: { margin: 0, fontSize: 12, lineHeight: 1.45, color: "#6B6B68" },
})
