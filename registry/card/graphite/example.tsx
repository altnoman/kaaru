import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Card } from "./component"

export default function Example() {
  return (
    <Card title={sample.title} subtitle={sample.subtitle} action={sample.action}>
      <div {...stylex.props(styles.stat)}>
        <span {...stylex.props(styles.figure)}>{sample.figure}</span>
        <span {...stylex.props(styles.note)}>{sample.note}</span>
      </div>
    </Card>
  )
}

const styles = stylex.create({
  stat: { display: "flex", flexDirection: "column", gap: 2 },
  figure: { fontSize: 28, fontWeight: 500, letterSpacing: "-0.02em", lineHeight: 1.15, color: "#1C1C1F", fontVariantNumeric: "tabular-nums" },
  note: { fontSize: 13, lineHeight: 1.4, color: "#7A7A82" },
})
