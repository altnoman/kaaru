import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Runway } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The night city photo the first screen sits on, with its two scrims (top to bottom, and the side edges). */
const SCRIM =
  "linear-gradient(180deg, rgba(6,10,12,.62) 0%, rgba(6,10,12,.34) 14%, rgba(6,10,12,.12) 32%, rgba(6,10,12,.08) 70%, rgba(6,10,12,.16) 100%), linear-gradient(90deg, rgba(6,10,12,.22) 0%, transparent 26%, transparent 74%, rgba(6,10,12,.22) 100%)"
const PHOTO = 'url("/looks/wirecenter-backdrop.jpg")'

/**
 * The wallet as it sits on the page: a 332 px column, 200 px down a 1440 × 900 photo, so the photo and
 * its scrims are drawn at that size and offset. On the phone it fills the width, on the same photo.
 * Shown with three weeks of days and a card that expires, so the top-ups, the failed one and the hollow
 * days all draw.
 */
export default function Example() {
  return (
    <div {...stylex.props(s.page)}>
      <div {...stylex.props(s.col)}>
        <Runway {...sample} horizon={24} autoTopUp={sample.autoTopUp && { ...sample.autoTopUp, expires: "2026-12-31" }} primaryAction="Add funds" />
      </div>
    </div>
  )
}

const s = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    minWidth: 0,
    padding: { default: 24, [PHONE]: 16 },
    backgroundColor: "#0B0F12",
    backgroundImage: `${SCRIM}, ${PHOTO}`,
    backgroundSize: { default: "1440px 900px, 1440px 900px, 1440px 960px", [PHONE]: "100% 100%, 100% 100%, auto 1500px" },
    backgroundPosition: { default: "0 -177px, 0 -177px, 0 -207px", [PHONE]: "0 0, 0 0, 58% -290px" },
    backgroundRepeat: "no-repeat",
    fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
  },
  col: { display: "grid", width: { default: 332, [PHONE]: "100%" }, maxWidth: "100%" },
})
