import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { RateTable } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The faint sky, lilac and aqua light behind Tieline's whole page; the table sits below the top wash. */
const AMBIENT =
  "radial-gradient(50% 45% at 8% 70%, rgba(140, 206, 246, 0.3), transparent 70%), radial-gradient(45% 45% at 95% 92%, rgba(186, 170, 246, 0.3), transparent 70%), radial-gradient(35% 35% at 55% 45%, rgba(160, 226, 236, 0.18), transparent 70%)"

/**
 * The table as it sits on Tieline's page: a 913px glass card at the left edge of a 1440px page, on the
 * warm canvas and the faint light that stays fixed behind the scrolling cards, so the glass has color to blur.
 */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.area)}>
        <RateTable {...sample} />
      </div>
    </div>
  )
}

const styles = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    maxWidth: { default: 977, [PHONE]: "none" },
    minWidth: 0,
    padding: { default: 32, [PHONE]: 16 },
    backgroundColor: "#F5F4EE",
    backgroundImage: AMBIENT,
    backgroundSize: { default: "1440px 900px", [PHONE]: "100% 844px" },
    backgroundPosition: { default: "0 -152px", [PHONE]: "0 -98px" },
    backgroundRepeat: "no-repeat",
    color: "#0E0E0C",
  },
  area: { display: "grid", minWidth: 0 },
})
