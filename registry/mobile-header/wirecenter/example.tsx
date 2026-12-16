import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { MobileHeader } from "./component"

export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <MobileHeader {...sample} actions={[]} />
    </div>
  )
}

const styles = stylex.create({
  page: {
    paddingTop: 12,
    paddingBottom: 20,
    backgroundColor: "#0B0F12",
    backgroundImage:
      "linear-gradient(180deg, rgba(6,10,12,.62) 0%, rgba(6,10,12,.34) 14%, rgba(6,10,12,.12) 32%, rgba(6,10,12,.08) 70%, rgba(6,10,12,.16) 100%), linear-gradient(90deg, rgba(6,10,12,.22) 0%, transparent 26%, transparent 74%, rgba(6,10,12,.22) 100%), url(/looks/wirecenter-backdrop.jpg)",
    backgroundSize: "cover",
    backgroundPosition: "58% 0%",
  },
})
