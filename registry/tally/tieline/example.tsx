import * as stylex from "@stylexjs/stylex"

import type { TallyProps } from "../_contract"
import { Tally } from "./component"

/** A hundred messages, as on Tieline's tile: delivered, lost since last week, and already failing before. */
const props: TallyProps = {
  title: "SMS success to Egypt fell to 71%",
  subtitle: "Every 100 messages sent this week",
  headline: "71%",
  detail: "was 93% last week",
  items: Array.from({ length: 100 }, (_, i) => ({
    id: `m${i}`,
    status: i < 71 ? "delivered" : i < 93 ? "lost" : "failing",
    title: i < 71 ? "Delivered" : i < 93 ? "Lost since last week" : "Already failing last week",
  })),
  statuses: [
    { id: "delivered", label: "Delivered", style: "solid" },
    { id: "lost", label: "Lost since last week", style: "outline" },
    { id: "failing", label: "Already failing", style: "alert" },
  ],
  cta: { label: "Open the delivery report", href: "#delivery" },
}

/** Tieline's warm canvas under its faint ambient light, so the white glass tile reads as it does there. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.box)}>
        <Tally {...props} />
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
  box: { maxWidth: 280, height: 168 },
})
