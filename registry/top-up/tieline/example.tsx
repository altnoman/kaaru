"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { TopUp } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The add funds sheet over Tieline's page: the warm canvas, its sky and lilac wash, and the sheet's scrim. */
export default function Example() {
  const [open, setOpen] = useState(true)
  return (
    <div {...stylex.props(styles.stage)}>
      <div aria-hidden {...stylex.props(styles.ambient)} />
      <div aria-hidden {...stylex.props(styles.wash)} />
      <div aria-hidden {...stylex.props(styles.scrim)} />
      <div {...stylex.props(styles.slot)}>
        <TopUp {...sample} open={open} onOpenChange={setOpen} presentation="inline" />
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
    height: { default: 760, [PHONE]: 844 },
    backgroundColor: "#F5F4EE",
  },
  ambient: {
    position: "absolute",
    inset: 0,
    backgroundImage:
      "radial-gradient(50% 45% at 8% 70%, rgba(140, 206, 246, 0.3), transparent 70%), radial-gradient(45% 45% at 95% 92%, rgba(186, 170, 246, 0.3), transparent 70%), radial-gradient(35% 35% at 55% 45%, rgba(160, 226, 236, 0.18), transparent 70%)",
  },
  wash: {
    position: "absolute",
    insetInline: 0,
    top: 0,
    height: 560,
    backgroundImage: {
      default:
        "radial-gradient(55% 95% at 22% 0%, rgba(140, 206, 246, 0.6), transparent 70%), radial-gradient(45% 90% at 88% 0%, rgba(186, 170, 246, 0.55), transparent 72%), radial-gradient(35% 70% at 58% 10%, rgba(160, 226, 236, 0.4), transparent 70%)",
      [PHONE]:
        "radial-gradient(130% 55% at 100% 0%, rgba(186, 170, 246, 0.65), transparent 70%), radial-gradient(110% 70% at 0% 0%, rgba(140, 206, 246, 0.75), transparent 70%), radial-gradient(70% 50% at 70% 45%, rgba(160, 226, 236, 0.4), transparent 70%)",
    },
  },
  scrim: { position: "absolute", inset: 0, backgroundColor: "rgba(14, 14, 12, 0.32)" },
  // Where Tieline puts the panel: 12px in from the top, right and bottom; on the phone, the bottom
  // 58% of the screen (the sheet's medium detent).
  slot: {
    position: "absolute",
    top: { default: 12, [PHONE]: "auto" },
    right: { default: 12, [PHONE]: 0 },
    bottom: { default: 12, [PHONE]: 0 },
    left: { default: 12, [PHONE]: 0 },
    height: { default: "auto", [PHONE]: "58%" },
    display: "flex",
    justifyContent: "flex-end",
  },
})
