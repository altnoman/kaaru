"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Switch } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  const [on, setOn] = useState<boolean>(sample.checked)
  const [alerts, setAlerts] = useState(false)
  return (
    <div {...stylex.props(styles.page)}>
      <Switch {...sample} checked={on} onChange={setOn} />
      <Switch label="Email me when fraud blocks a call" checked={alerts} onChange={setAlerts} />
    </div>
  )
}

const styles = stylex.create({
  // Tieline's warm canvas with the cool sky, lilac and aqua wash from the top of its page.
  page: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: "100%",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 16,
    paddingBlock: 32,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#F5F4EE",
    backgroundImage:
      "radial-gradient(55% 95% at 22% 0%, rgba(140, 206, 246, 0.6), transparent 70%), radial-gradient(45% 90% at 88% 0%, rgba(186, 170, 246, 0.55), transparent 72%), radial-gradient(35% 70% at 58% 10%, rgba(160, 226, 236, 0.4), transparent 70%)",
    backgroundSize: "100% 560px",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "0 -64px",
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
  },
})
