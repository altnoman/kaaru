"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { CommandPalette } from "./component"

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <div {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.frame)}>
        <CommandPalette {...sample} open presentation="inline" onOpenChange={() => {}} />
      </div>
      <button type="button" onClick={() => setOpen(true)} {...stylex.props(styles.open)}>
        Open as a real palette
      </button>
      <CommandPalette {...sample} open={open} onOpenChange={setOpen} />
    </div>
  )
}

const styles = stylex.create({
  root: { display: "flex", flexDirection: "column", alignItems: "center", gap: 12, fontFamily: "inherit" },
  frame: { boxSizing: "border-box", display: "flex", justifyContent: "center", width: "100%", padding: 24, backgroundColor: "#F7F7F8" },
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
