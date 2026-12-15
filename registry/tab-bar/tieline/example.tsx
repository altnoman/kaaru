"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"
import {
  Analytics01Icon,
  DashboardSquare01Icon,
  FileScriptIcon,
  MoreHorizontalIcon,
  PlusSignIcon,
  SmartPhone01Icon,
} from "@hugeicons/core-free-icons"

import { sample, type TabBarItem } from "../_contract"
import { TabBar } from "./component"

/** A console's phone tabs: four sections and More, with Add funds as the round action. */
const items: TabBarItem[] = [
  { id: "home", label: "Home", icon: DashboardSquare01Icon },
  { id: "logs", label: "Logs", icon: FileScriptIcon },
  { id: "analytics", label: "Analytics", icon: Analytics01Icon },
  { id: "numbers", label: "Numbers", icon: SmartPhone01Icon },
  { id: "more", label: "More", icon: MoreHorizontalIcon },
]

export default function Example() {
  const [tab, setTab] = useState("home")
  return (
    <div {...stylex.props(styles.page)}>
      <TabBar {...sample} items={items} activeId={tab} onSelect={setTab} action={{ label: "Add funds", icon: PlusSignIcon }} />
    </div>
  )
}

// The foot of Tieline's phone screen: the warm canvas under its fixed sky and lilac light.
const styles = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    paddingTop: 14,
    paddingInline: 12,
    paddingBottom: 10,
    backgroundColor: "#F5F4EE",
    backgroundImage:
      "radial-gradient(50% 45% at 8% 70%, rgba(140, 206, 246, 0.3), transparent 70%), radial-gradient(45% 45% at 95% 92%, rgba(186, 170, 246, 0.3), transparent 70%), radial-gradient(35% 35% at 55% 45%, rgba(160, 226, 236, 0.18), transparent 70%)",
    backgroundSize: "100% 844px",
    backgroundPosition: "bottom",
    backgroundRepeat: "no-repeat",
  },
})
