import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { KpiBand } from "./component"

const PHONE = "@media (max-width: 860px)"

/** Tieline's page wash behind the top of the page: sky, lilac and aqua light over the warm canvas. */
const WASH =
  "radial-gradient(55% 95% at 22% 0%, rgba(140, 206, 246, 0.6), transparent 70%), radial-gradient(45% 90% at 88% 0%, rgba(186, 170, 246, 0.55), transparent 72%), radial-gradient(35% 70% at 58% 10%, rgba(160, 226, 236, 0.4), transparent 70%)"
/** The faint light behind the whole page, so glass below the wash still has color to blur. */
const AMBIENT =
  "radial-gradient(50% 45% at 8% 70%, rgba(140, 206, 246, 0.3), transparent 70%), radial-gradient(45% 45% at 95% 92%, rgba(186, 170, 246, 0.3), transparent 70%), radial-gradient(35% 35% at 55% 45%, rgba(160, 226, 236, 0.18), transparent 70%)"

/**
 * The band on Tieline's page as it sits there: on desktop 172 px down the 560 px wash, so the wash
 * is drawn at that size and offset; on the phone it sits below the wash, on the canvas and the faint light.
 */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <KpiBand {...sample} />
    </div>
  )
}

const styles = stylex.create({
  page: {
    width: "100%",
    minWidth: 0,
    paddingBlock: { default: 24, [PHONE]: 16 },
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#F5F4EE",
    backgroundImage: { default: `${WASH}, ${AMBIENT}`, [PHONE]: AMBIENT },
    backgroundSize: {
      default: "100% 560px, 100% 560px, 100% 560px, 100% 900px, 100% 900px, 100% 900px",
      [PHONE]: "100% 844px, 100% 844px, 100% 844px",
    },
    backgroundPosition: { default: "0 -148px", [PHONE]: "0 -84px" },
    backgroundRepeat: "no-repeat",
    color: "#0E0E0C",
  },
})
