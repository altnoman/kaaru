import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { AlertBoard } from "./component"

const PHONE = "@media (max-width: 860px)"

/** Tieline's page behind the board: the warm canvas under the page's faint ambient light, so the white glass tiles read as they do there. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <AlertBoard {...sample} />
    </div>
  )
}

const styles = stylex.create({
  page: {
    width: "100%",
    boxSizing: "border-box",
    paddingBlock: { default: 24, [PHONE]: 20 },
    paddingInline: { default: 24, [PHONE]: 16 },
    backgroundColor: "#F5F4EE",
    // The page's fixed ambient light as it falls on this board on a 1440 × 900 screen: its three
    // soft blooms sized to that screen and placed relative to the board, so the glass gets the same faint tint.
    backgroundImage:
      "radial-gradient(720px 405px at -240px 234px, rgba(140, 206, 246, 0.3), transparent 70%), radial-gradient(648px 405px at 1013px 432px, rgba(186, 170, 246, 0.3), transparent 70%), radial-gradient(504px 315px at 437px 9px, rgba(160, 226, 236, 0.18), transparent 70%)",
  },
})
