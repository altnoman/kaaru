import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { SeriesExplorer } from "./component"

const PHONE = "@media (max-width: 860px)"

/** Tieline's wash behind the top of the page. */
const WASH =
  "radial-gradient(55% 95% at 22% 0%, rgba(140, 206, 246, 0.6), transparent 70%), radial-gradient(45% 90% at 88% 0%, rgba(186, 170, 246, 0.55), transparent 72%), radial-gradient(35% 70% at 58% 10%, rgba(160, 226, 236, 0.4), transparent 70%)"
/** The faint sky, lilac and aqua light behind the whole page. */
const AMBIENT =
  "radial-gradient(50% 45% at 8% 70%, rgba(140, 206, 246, 0.3), transparent 70%), radial-gradient(45% 45% at 95% 92%, rgba(186, 170, 246, 0.3), transparent 70%), radial-gradient(35% 35% at 55% 45%, rgba(160, 226, 236, 0.18), transparent 70%)"

/**
 * The chart as it sits on Tieline's page. On desktop it fills a 451px column of a 477px row, 957px
 * across and 421px down a 1440px page, so the wash and the faint light are drawn at that size and
 * offset, as on a 900px-tall screen scrolled 32px. On the phone it sits well below the wash, on the
 * faint light alone.
 */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.area)}>
        <SeriesExplorer {...sample} />
      </div>
    </div>
  )
}

const styles = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    maxWidth: { default: 515, [PHONE]: "none" },
    minWidth: 0,
    padding: { default: 32, [PHONE]: 16 },
    backgroundColor: "#F5F4EE",
    backgroundImage: { default: `${WASH}, ${AMBIENT}`, [PHONE]: AMBIENT },
    backgroundSize: {
      default: "1440px 560px, 1440px 560px, 1440px 560px, 1440px 900px, 1440px 900px, 1440px 900px",
      [PHONE]: "100% 844px",
    },
    // The wash scrolls with the page; the faint light stays fixed to the screen, here scrolled 32px.
    backgroundPosition: {
      default: "-925px -389px, -925px -389px, -925px -389px, -925px -357px, -925px -357px, -925px -357px",
      [PHONE]: "0 -147px",
    },
    backgroundRepeat: "no-repeat",
    color: "#0E0E0C",
  },
  // A grid cell like Tieline's dashboard area: the card fills the row and the lights take the slack.
  area: { display: "grid", minWidth: 0, height: { default: 477, [PHONE]: "auto" } },
})
