"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { Dialog } from "./component"

const PHONE = "@media (max-width: 860px)"

/** A critical question in Wirecenter's sheet, over the mint dot canvas and the sheet's scrim. */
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
          tone="critical"
          title="Turn off auto top-up?"
          description="Nothing would refill the shared balance."
          points={[
            "At €541 a day the balance runs out around Dec 22, and every project stops with it.",
            "7 messaging campaigns need auto top-up on to stay registered.",
            "Accounts with active numbers, agents or SIP endpoints must keep it on, so the account may be suspended.",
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
    width: { default: 484, [PHONE]: "100%" },
    maxWidth: "100%",
    height: { default: 760, [PHONE]: 844 },
    backgroundColor: "#ECEFEC",
    backgroundImage: "radial-gradient(circle at 1px 1px, #D3D9D4 1px, transparent 1.4px)",
    backgroundSize: "16px 16px",
  },
  scrim: { position: "absolute", inset: 0, backgroundColor: "rgba(16,22,26,.36)" },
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
