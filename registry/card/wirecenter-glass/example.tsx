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
    backgroundColor: "#0B0F12",
    backgroundImage:
      "linear-gradient(180deg, rgba(6,10,12,.62) 0%, rgba(6,10,12,.34) 14%, rgba(6,10,12,.12) 32%, rgba(6,10,12,.08) 70%, rgba(6,10,12,.16) 100%), linear-gradient(90deg, rgba(6,10,12,.22) 0%, transparent 26%, transparent 74%, rgba(6,10,12,.22) 100%), url(/looks/wirecenter-backdrop.jpg)",
    backgroundSize: "cover",
    backgroundPosition: "50% 50%",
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
    color: "#F3F5F6",
  },
  note: { margin: 0, fontSize: 13, lineHeight: 1.45, color: "rgba(255,255,255,.85)" },
})
