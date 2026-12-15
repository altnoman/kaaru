import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Sparkline } from "./component"

/** Tieline's frosted key-number tile on the warm canvas, the surface the trend sits on there. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.tile)}>
        <Sparkline {...sample} />
      </div>
    </div>
  )
}

const styles = stylex.create({
  page: {
    width: "100%",
    boxSizing: "border-box",
    padding: 16,
    backgroundColor: "#F5F4EE",
    backgroundImage:
      "radial-gradient(55% 95% at 22% 0%, rgba(140, 206, 246, 0.6), transparent 70%), radial-gradient(45% 90% at 88% 0%, rgba(186, 170, 246, 0.55), transparent 72%)",
    color: "#0E0E0C",
  },
  tile: {
    paddingInline: 14,
    paddingBlock: 9,
    borderRadius: 12,
    backgroundImage: "linear-gradient(180deg, rgba(255, 255, 255, 0.82) 0%, rgba(255, 255, 255, 0.68) 100%)",
  },
})
