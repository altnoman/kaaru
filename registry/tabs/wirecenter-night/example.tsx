"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Tabs } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  const [range, setRange] = useState("30d")
  const [view, setView] = useState("hangup")
  return (
    <div {...stylex.props(styles.page)}>
      {/* The phone's range pill, straight on the night photo. */}
      <Tabs
        label="Date range"
        stretch
        items={[
          { id: "today", label: "Today", short: "Today" },
          { id: "7d", label: "Last 7 days", short: "7D" },
          { id: "30d", label: "Last 30 days", short: "30D" },
          { id: "90d", label: "Last 90 days", short: "90D" },
        ]}
        value={range}
        onChange={setRange}
      />
      {/* The call quality panel: white at night over the photo. */}
      <div {...stylex.props(styles.panel)}>
        <Tabs
          label="Quality view"
          stretch
          items={[
            { id: "hangup", label: "Who hung up" },
            { id: "mos", label: "Call quality" },
          ]}
          value={view}
          onChange={setView}
        />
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
    backgroundColor: "rgba(255,255,255,.14)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.14)",
    color: "#F3F5F6",
  },
})
