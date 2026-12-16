"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Tabs } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  const [view, setView] = useState("project")
  const [tab, setTab] = useState(sample.value)
  return (
    <div {...stylex.props(styles.page)}>
      {/* The lavender spend tile over the night photo. */}
      <div {...stylex.props(styles.panel)}>
        <Tabs
          label="Split spend"
          stretch
          items={[
            { id: "project", label: "By Project" },
            { id: "product", label: "By Product" },
          ]}
          value={view}
          onChange={setView}
        />
        <Tabs {...sample} value={tab} onChange={setTab} />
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
    backgroundColor: "#0B0F12",
    backgroundImage:
      "linear-gradient(180deg, rgba(6,10,12,.62) 0%, rgba(6,10,12,.34) 14%, rgba(6,10,12,.12) 32%, rgba(6,10,12,.08) 70%, rgba(6,10,12,.16) 100%), linear-gradient(90deg, rgba(6,10,12,.22) 0%, transparent 26%, transparent 74%, rgba(6,10,12,.22) 100%), url(/looks/wirecenter-backdrop.jpg)",
    backgroundSize: "cover",
    backgroundPosition: { default: "50% 50%", [PHONE]: "58% 0%" },
    fontFamily: "var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif",
  },
  panel: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 16,
    width: "100%",
    maxWidth: 560,
    padding: { default: 20, [PHONE]: 18 },
    borderRadius: { default: 28, [PHONE]: 22 },
    backdropFilter: "blur(32px)",
    WebkitBackdropFilter: "blur(32px)",
    color: "#FFFFFF",
    backgroundColor: "rgba(205,210,250,.16)",
    backgroundImage:
      "radial-gradient(46% 42% at 100% 0%, rgba(185,188,235,.22) 0%, transparent 100%), linear-gradient(160deg, rgba(205,210,250,.16) 0%, rgba(205,210,250,.10) 75%, rgba(205,210,250,.16) 100%)",
  },
})
