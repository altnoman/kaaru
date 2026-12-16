import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Card } from "./component"

export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.slot)}>
        <Card title={sample.title} subtitle={sample.subtitle} action={sample.action}>
          <p {...stylex.props(styles.figure)}>{sample.figure}</p>
          <p {...stylex.props(styles.note)}>{sample.note}</p>
        </Card>
      </div>
    </div>
  )
}

const styles = stylex.create({
  page: {
    display: "flex",
    padding: 24,
    backgroundColor: "#ECEFEC",
  },
  slot: { display: "flex", width: "100%", maxWidth: 380 },
  figure: {
    margin: 0,
    fontFamily: '"Urbanist", ui-sans-serif, system-ui, sans-serif',
    fontSize: 40,
    fontWeight: 400,
    letterSpacing: "-0.025em",
    lineHeight: 1,
    fontVariantNumeric: "tabular-nums",
    color: "#10161A",
  },
  note: { margin: 0, fontSize: 13, lineHeight: 1.45, color: "#535C57" },
})
