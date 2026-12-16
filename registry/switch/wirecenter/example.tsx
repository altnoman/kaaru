"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Switch } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  const [on, setOn] = useState<boolean>(sample.checked)
  const [low, setLow] = useState(true)
  const [mail, setMail] = useState(false)
  return (
    <div {...stylex.props(styles.page)}>
      {/* The smoked-glass balance card over the night photo. */}
      <div {...stylex.props(styles.glass)}>
        <Switch {...sample} tone="dark" checked={on} onChange={setOn} />
      </div>
      {/* The funds sheet on white. */}
      <div {...stylex.props(styles.white)}>
        <Switch label="Email me when the balance runs low" checked={low} onChange={setLow} />
        <Switch label="Email me every receipt" checked={mail} onChange={setMail} />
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
    flexWrap: "wrap",
    alignItems: "center",
    gap: 16,
    paddingBlock: 32,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#0B0F12",
    backgroundImage:
      "linear-gradient(180deg, rgba(6,10,12,.62) 0%, rgba(6,10,12,.34) 14%, rgba(6,10,12,.12) 32%, rgba(6,10,12,.08) 70%, rgba(6,10,12,.16) 100%), linear-gradient(90deg, rgba(6,10,12,.22) 0%, transparent 26%, transparent 74%, rgba(6,10,12,.22) 100%), url(/looks/wirecenter-backdrop.jpg)",
    backgroundSize: "cover",
    backgroundPosition: { default: "50% 50%", [PHONE]: "58% 0%" },
  },
  glass: {
    display: "flex",
    padding: 16,
    borderRadius: 28,
    backgroundColor: "rgba(255,255,255,.10)",
    backgroundImage:
      "radial-gradient(120% 70% at 12% 18%, rgba(150,185,225,.10) 0%, transparent 62%), radial-gradient(90% 60% at 92% 96%, rgba(225,180,160,.08) 0%, transparent 70%), linear-gradient(180deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,.07) 100%)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.14)",
    backdropFilter: "blur(32px)",
    WebkitBackdropFilter: "blur(32px)",
  },
  white: { display: "flex", gap: 8, padding: 16, borderRadius: 28, backgroundColor: "#FFFFFF", borderWidth: 1, borderStyle: "solid", borderColor: "#E0E5E1" },
})
