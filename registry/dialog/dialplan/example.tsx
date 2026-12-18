"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { Dialog } from "./component"

const PHONE = "@media (max-width: 860px)"

/** An alert question over Dialplan's luminous canvas and the sheet's warm scrim. */
export default function Example() {
  const [open, setOpen] = useState(true)
  return (
    <div {...stylex.props(styles.stage)}>
      <div aria-hidden {...stylex.props(styles.scrim)} />
      <div {...stylex.props(styles.slot)}>
        <Dialog
          open={open}
          onOpenChange={setOpen}
          presentation="inline"
          title="Turn off auto top-up?"
          description="Nothing would refill your funds. Renewals on Dec 22 need $8,840 and funds cover $6,700."
          points={[
            "Numbers that can’t renew are released after 7 days.",
            "Channels fall back to the shared pool at peak.",
          ]}
          cancelLabel="Keep it on"
          confirmLabel="Turn off"
        />
      </div>
    </div>
  )
}

const styles = stylex.create({
  stage: {
    position: "relative",
    isolation: "isolate",
    overflow: "hidden",
    width: { default: 464, [PHONE]: "100%" },
    maxWidth: "100%",
    height: { default: 640, [PHONE]: 844 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, -apple-system, sans-serif",
  },
  scrim: { position: "absolute", inset: 0, backgroundColor: "rgba(30,30,28,0.28)" },
  slot: {
    position: "absolute",
    top: { default: 12, [PHONE]: "auto" },
    right: { default: 12, [PHONE]: 0 },
    bottom: { default: 12, [PHONE]: 0 },
    left: { default: 12, [PHONE]: 0 },
    height: { default: "auto", [PHONE]: "62%" },
    display: "flex",
    justifyContent: "flex-end",
  },
})
