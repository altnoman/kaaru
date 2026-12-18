"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Switch } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The auto top-up row from the add funds sheet: a white row on the sheet's pale panel. */
export default function Example() {
  const [on, setOn] = useState<boolean>(sample.checked)
  const [alert, setAlert] = useState(false)
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.row)}>
        <span {...stylex.props(styles.text)}>
          <span>Auto top-up</span>
          <span {...stylex.props(styles.muted)}>Add $3,000 when funds drop below $500</span>
        </span>
        <Switch label={sample.label} checked={on} onChange={setOn} />
      </div>
      <div {...stylex.props(styles.row)}>
        <span {...stylex.props(styles.text)}>
          <span>Low balance email</span>
          <span {...stylex.props(styles.muted)}>Below $1,000, checked hourly</span>
        </span>
        <Switch label="Low balance email" checked={alert} onChange={setAlert} />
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
    flexDirection: "column",
    gap: 10,
    paddingBlock: 32,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "rgba(250,250,249,1)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, -apple-system, sans-serif",
  },
  row: { boxSizing: "border-box", display: "flex", alignItems: "center", gap: 12, width: 400, maxWidth: "100%", padding: 14, borderRadius: 14, backgroundColor: "#FFFFFF" },
  text: { display: "grid", gap: 2, flex: "1 1 auto", fontSize: 14 },
  muted: { fontSize: 12, color: "#6B6B68", display: "block" },
})
