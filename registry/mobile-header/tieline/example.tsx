import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { MobileHeader } from "./component"

export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <MobileHeader
        {...sample}
        subtitle="Messages up 5.1% on the previous 30 days. 2 items in Needs attention can’t wait."
        switcher={{ label: "All accounts" }}
      />
    </div>
  )
}

// Tieline's phone page: the warm canvas under its lilac, sky and aqua wash.
const styles = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    backgroundColor: "#F5F4EE",
    backgroundImage:
      "radial-gradient(130% 55% at 100% 0%, rgba(186, 170, 246, 0.65), transparent 70%), radial-gradient(110% 70% at 0% 0%, rgba(140, 206, 246, 0.75), transparent 70%), radial-gradient(70% 50% at 70% 45%, rgba(160, 226, 236, 0.4), transparent 70%)",
    backgroundSize: "100% 560px",
    backgroundRepeat: "no-repeat",
  },
})
