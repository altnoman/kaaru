"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { WorkspaceSwitcher } from "./component"

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <div {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.frame)}>
        <WorkspaceSwitcher {...sample} open presentation="inline" onOpenChange={() => {}} />
      </div>
      <button type="button" onClick={() => setOpen(true)} {...stylex.props(styles.open)}>
        Open as a real sheet
      </button>
      <WorkspaceSwitcher {...sample} open={open} onOpenChange={setOpen} />
    </div>
  )
}

const styles = stylex.create({
  root: { display: "flex", flexDirection: "column", alignItems: "center", gap: 12, width: "100%", fontFamily: "inherit" },
  // The sheet rises from the foot of a phone screen, over the same dim scrim it opens on.
  frame: {
    boxSizing: "border-box",
    display: "flex",
    alignItems: "flex-end",
    width: "min(390px, 100%)",
    paddingTop: 48,
    backgroundColor: "#ADADAD",
  },
  open: {
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "#1C1C1F",
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    textDecoration: "underline",
    textUnderlineOffset: 3,
    cursor: "pointer",
  },
})
