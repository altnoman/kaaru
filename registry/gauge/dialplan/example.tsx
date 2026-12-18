import * as stylex from "@stylexjs/stylex"

import { Gauge } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The answer-seizure ratio tile from the map's fact row, on the canvas. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.slot)}>
        <Gauge title="ASR" subtitle="" value={66} max={100} display="66" unit="%" />
      </div>
      <div {...stylex.props(styles.slot)}>
        <Gauge title="Call quality" subtitle="last 24 hours" value={4.2} max={5} display="4.2" unit="MOS" caption="97% rated good" />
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
    gap: 10,
    paddingBlock: 32,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, -apple-system, sans-serif",
  },
  slot: { width: 198, maxWidth: "100%" },
})
