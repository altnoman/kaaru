"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { Invoice01Icon, SmartPhone01Icon, ArrowLeftRightIcon } from "@hugeicons/core-free-icons"

import { Drawer } from "./component"

const PHONE = "@media (max-width: 860px)"

/** A project's sheet over Wirecenter's mint dot canvas and the sheet's scrim. */
export default function Example() {
  const [open, setOpen] = useState(true)
  return (
    <div {...stylex.props(styles.stage)}>
      <div aria-hidden {...stylex.props(styles.scrim)} />
      <div {...stylex.props(styles.slot)}>
        <Drawer
          open={open}
          onOpenChange={setOpen}
          presentation="inline"
          title="Halden EU"
          subtitle="Production"
          status={{ label: "Active", tone: "positive" }}
          rows={[
            { id: "spend", label: "Spend this month", value: "€3,980" },
            { id: "share", label: "Share of spend", value: "53%" },
            { id: "numbers", label: "Numbers", value: "96" },
            { id: "messages", label: "Messages", value: "1.24M" },
            { id: "calls", label: "Voice minutes", value: "182,400" },
          ]}
          links={[
            { id: "statement", label: "Statement", icon: Invoice01Icon },
            { id: "transfer", label: "Transfer numbers", icon: SmartPhone01Icon },
          ]}
          primaryAction="Show only this project"
          primaryActionIcon={ArrowLeftRightIcon}
          secondaryAction="Configuration"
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
  // Where the source puts the panel: 12px in from the top, right and bottom; on the phone, the bottom
  // 62% of the screen (the sheet's medium detent).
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
