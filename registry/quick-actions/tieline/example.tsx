import * as stylex from "@stylexjs/stylex"

import { sampleShortcuts } from "../_contract"
import { QuickActions } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.slot)}>
        <QuickActions {...sampleShortcuts} />
      </div>
    </div>
  )
}

const styles = stylex.create({
  // Tieline's page behind this card: the warm canvas under the faint sky, lilac and aqua light that
  // stays fixed to the screen. The light is placed so the card sits on the same part of it as in
  // Tieline (the right half of its last row at 1440; on phones, scrolled into view).
  page: {
    boxSizing: "border-box",
    width: "100%",
    display: "flex",
    justifyContent: "flex-start",
    paddingBlock: 24,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#F5F4EE",
    backgroundImage:
      "radial-gradient(50% 45% at 8% 70%, rgba(140, 206, 246, 0.3), transparent 70%), radial-gradient(45% 45% at 95% 92%, rgba(186, 170, 246, 0.3), transparent 70%), radial-gradient(35% 35% at 55% 45%, rgba(160, 226, 236, 0.18), transparent 70%)",
    backgroundSize: { default: "1440px 2400px", [PHONE]: "100% 844px" },
    backgroundPosition: { default: "-694px -1879px", [PHONE]: "0 -96px" },
    backgroundRepeat: "no-repeat",
  },
  // Six of Tieline's twelve columns at 1440.
  slot: { width: "100%", maxWidth: 682, display: "grid" },
})
