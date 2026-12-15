import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Runway } from "./component"

const PHONE = "@media (max-width: 860px)"

/** Tieline's page wash behind the top of the page, desktop and phone. */
const WASH =
  "radial-gradient(55% 95% at 22% 0%, rgba(140, 206, 246, 0.6), transparent 70%), radial-gradient(45% 90% at 88% 0%, rgba(186, 170, 246, 0.55), transparent 72%), radial-gradient(35% 70% at 58% 10%, rgba(160, 226, 236, 0.4), transparent 70%)"
const WASH_PHONE =
  "radial-gradient(130% 55% at 100% 0%, rgba(186, 170, 246, 0.65), transparent 70%), radial-gradient(110% 70% at 0% 0%, rgba(140, 206, 246, 0.75), transparent 70%), radial-gradient(70% 50% at 70% 45%, rgba(160, 226, 236, 0.4), transparent 70%)"
/** The faint light behind the whole page. */
const AMBIENT =
  "radial-gradient(50% 45% at 8% 70%, rgba(140, 206, 246, 0.3), transparent 70%), radial-gradient(45% 45% at 95% 92%, rgba(186, 170, 246, 0.3), transparent 70%), radial-gradient(35% 35% at 55% 45%, rgba(160, 226, 236, 0.18), transparent 70%)"

/**
 * The wallet as it sits on Tieline's page. On desktop it fills a 335 px column, 477 px tall row,
 * 420 px down a 1440 px page, so the wash and the faint light are drawn at that size and offset.
 * On the phone it sits at the top of the page, on the phone wash.
 */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.area)}>
        <Runway {...sample} />
      </div>
    </div>
  )
}

const styles = stylex.create({
  page: {
    width: "100%",
    maxWidth: { default: 399, [PHONE]: "none" },
    minWidth: 0,
    padding: { default: 32, [PHONE]: 16 },
    backgroundColor: "#F5F4EE",
    backgroundImage: { default: `${WASH}, ${AMBIENT}`, [PHONE]: `${WASH_PHONE}, ${AMBIENT}` },
    backgroundSize: {
      default: "1440px 560px, 1440px 560px, 1440px 560px, 1440px 900px, 1440px 900px, 1440px 900px",
      [PHONE]: "100% 560px, 100% 560px, 100% 560px, 100% 844px, 100% 844px, 100% 844px",
    },
    backgroundPosition: { default: "0 -388px", [PHONE]: "0 -152px" },
    backgroundRepeat: "no-repeat",
    color: "#0E0E0C",
  },
  // A grid cell like Tieline's dashboard area: the card fills the row height and the chart takes the slack.
  area: { display: "grid", minWidth: 0, minHeight: { default: 477, [PHONE]: 0 } },
})
