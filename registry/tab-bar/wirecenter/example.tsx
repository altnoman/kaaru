"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { TabBar } from "./component"

export default function Example() {
  const [active, setActive] = useState(sample.activeId)
  return (
    <div {...stylex.props(styles.page)}>
      <TabBar
        {...sample}
        activeId={active}
        onSelect={setActive}
        status={{ value: 4, label: "days left", slots: 7, detail: "$1,498" }}
      />
    </div>
  )
}

const styles = stylex.create({
  page: {
    paddingTop: 120,
    paddingBottom: 16,
    paddingInline: 12,
    backgroundColor: "#0B0F12",
    backgroundImage:
      "linear-gradient(180deg, rgba(6,10,12,.62) 0%, rgba(6,10,12,.34) 14%, rgba(6,10,12,.12) 32%, rgba(6,10,12,.08) 70%, rgba(6,10,12,.16) 100%), linear-gradient(90deg, rgba(6,10,12,.22) 0%, transparent 26%, transparent 74%, rgba(6,10,12,.22) 100%), url(/looks/wirecenter-backdrop.jpg)",
    backgroundSize: "cover",
    backgroundPosition: "58% 60%",
  },
})
