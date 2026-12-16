import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Waffle } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The card at the width of the first screen's left lane, over the night city photo and its scrims. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.lane)}>
        <Waffle {...sample} />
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
    alignItems: "flex-start",
    paddingBlock: { default: 32, [PHONE]: 16 },
    paddingInline: { default: 24, [PHONE]: 16 },
    backgroundColor: "#0B0F12",
    backgroundImage:
      "linear-gradient(180deg, rgba(6,10,12,.62) 0%, rgba(6,10,12,.34) 14%, rgba(6,10,12,.12) 32%, rgba(6,10,12,.08) 70%, rgba(6,10,12,.16) 100%), linear-gradient(90deg, rgba(6,10,12,.22) 0%, transparent 26%, transparent 74%, rgba(6,10,12,.22) 100%), url(/looks/wirecenter-backdrop.jpg)",
    backgroundSize: "cover",
    backgroundPosition: { default: "0% 100%", [PHONE]: "58% 0%" },
    color: "#F3F5F6",
    fontFamily: "var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif",
    fontSize: 14,
    lineHeight: 1.45,
  },
  lane: { display: "flex", width: { default: 332, [PHONE]: "100%" }, maxWidth: "100%" },
})
