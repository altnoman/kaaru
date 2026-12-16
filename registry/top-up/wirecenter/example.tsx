"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { TopUp } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The add funds sheet over Wirecenter's mint dot canvas and the sheet's scrim. */
export default function Example() {
  const [open, setOpen] = useState(true)
  return (
    <div {...stylex.props(styles.stage)}>
      <div aria-hidden {...stylex.props(styles.scrim)} />
      <div {...stylex.props(styles.slot)}>
        <TopUp
          {...sample}
          methods={[{ id: "card", label: "Visa ending 4421", note: "This card expires on Dec 31." }]}
          methodAction="Update card"
          open={open}
          onOpenChange={setOpen}
          presentation="inline"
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
    height: { default: 900, [PHONE]: 844 },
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
