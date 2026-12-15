import * as stylex from "@stylexjs/stylex"

import type { StepProgressProps } from "../_contract"
import { StepProgress } from "./component"

/** Tieline's held-numbers track: three SIMs parked at review, a closed gate before approval. */
const props: StepProgressProps = {
  steps: [
    { id: "submitted", label: "Submitted" },
    { id: "review", label: "In review" },
    { id: "approved", label: "Approved" },
  ],
  current: 1,
  heldCount: 3,
  heldUnit: "numbers held",
}

/** Tieline's frosted tile on the warm canvas, the surface the track sits on there. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.tile)}>
        <StepProgress {...props} />
      </div>
    </div>
  )
}

const styles = stylex.create({
  page: {
    width: "100%",
    boxSizing: "border-box",
    padding: 24,
    backgroundColor: "#F5F4EE",
    backgroundImage:
      "radial-gradient(720px 405px at -240px 234px, rgba(140, 206, 246, 0.3), transparent 70%), radial-gradient(648px 405px at 1013px 432px, rgba(186, 170, 246, 0.3), transparent 70%), radial-gradient(504px 315px at 437px 9px, rgba(160, 226, 236, 0.18), transparent 70%)",
  },
  tile: {
    boxSizing: "border-box",
    maxWidth: 280,
    paddingTop: 12,
    paddingBottom: 12,
    paddingLeft: 14,
    paddingRight: 14,
    borderRadius: 24,
    backgroundImage: "linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.6) 100%)",
  },
})
