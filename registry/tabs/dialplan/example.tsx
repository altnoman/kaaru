"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Tabs } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  const [v, setV] = useState(sample.value)
  const [mode, setMode] = useState("cost")
  const [view, setView] = useState("use")
  return (
    <div {...stylex.props(styles.page)}>
      <Tabs label={sample.label} items={sample.items} value={v} onChange={setV} />
      {/* In a card head: the small size. */}
      <div {...stylex.props(styles.card)}>
        <Tabs label="Show" size="s" items={[{ id: "cost", label: "Cost" }, { id: "count", label: "Count" }]} value={mode} onChange={setMode} />
        <Tabs label="Group channels" stretch items={[{ id: "use", label: "By use" }, { id: "pool", label: "By pool" }]} value={view} onChange={setView} />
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
    alignItems: "flex-start",
    gap: 16,
    paddingBlock: 32,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, -apple-system, sans-serif",
  },
  card: { boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 16, width: 330, maxWidth: "100%", padding: 20, borderRadius: 20, backgroundColor: "#FFFFFF" },
})
