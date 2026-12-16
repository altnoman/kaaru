"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Header } from "./component"

const ranges = [
  { id: "today", label: "Today", short: "Today" },
  { id: "7d", label: "Last 7 days", short: "7D" },
  { id: "30d", label: "Last 30 days", short: "30D" },
  { id: "90d", label: "Last 90 days", short: "90D" },
]

export default function Example() {
  const [range, setRange] = useState(sample.rangeId)
  return (
    <div {...stylex.props(styles.page)}>
      <Header {...sample} ranges={ranges} rangeId={range} onRangeChange={setRange} />
    </div>
  )
}

const styles = stylex.create({
  page: {
    minHeight: 320,
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-start",
    paddingInline: { default: 24, "@media (max-width: 860px)": 16 },
    paddingTop: 76,
    paddingBottom: 24,
    backgroundColor: "#0B0F12",
    backgroundImage:
      "linear-gradient(180deg, rgba(6,10,12,.62) 0%, rgba(6,10,12,.34) 14%, rgba(6,10,12,.12) 32%, rgba(6,10,12,.08) 70%, rgba(6,10,12,.16) 100%), linear-gradient(90deg, rgba(6,10,12,.22) 0%, transparent 26%, transparent 74%, rgba(6,10,12,.22) 100%), url(/looks/wirecenter-backdrop.jpg)",
    backgroundSize: "cover",
    backgroundPosition: "50% 50%",
  },
})
