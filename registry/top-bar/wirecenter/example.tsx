"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { Add01Icon } from "@hugeicons/core-free-icons"

import { sample } from "../_contract"
import { TopBar } from "./component"

/** The sample's nav plus a few more pages, so the More menu has something to hold. */
const nav = [
  ...(sample.nav ?? []),
  { id: "campaigns", label: "Campaigns" },
  { id: "logs", label: "Logs" },
  { id: "storage", label: "Storage" },
  { id: "settings", label: "Settings" },
]

export default function Example() {
  const [active, setActive] = useState(sample.activeNavId)
  const [scope, setScope] = useState(sample.scopeId)
  return (
    <div {...stylex.props(styles.page)}>
      <TopBar
        {...sample}
        actions={[{ id: "add-funds", label: "Add funds", icon: Add01Icon }]}
        nav={nav}
        activeNavId={active}
        onNavigate={setActive}
        scopeId={scope}
        onScopeChange={setScope}
      />
    </div>
  )
}

const styles = stylex.create({
  page: {
    minHeight: 360,
    backgroundColor: "#0B0F12",
    backgroundImage:
      "linear-gradient(180deg, rgba(6,10,12,.62) 0%, rgba(6,10,12,.34) 14%, rgba(6,10,12,.12) 32%, rgba(6,10,12,.08) 70%, rgba(6,10,12,.16) 100%), linear-gradient(90deg, rgba(6,10,12,.22) 0%, transparent 26%, transparent 74%, rgba(6,10,12,.22) 100%), url(/looks/wirecenter-backdrop.jpg)",
    backgroundSize: "cover",
    backgroundPosition: "50% 30%",
  },
})
