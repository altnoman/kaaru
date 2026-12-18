"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sampleActions, sampleFilter } from "../_contract"
import { Menu } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  const [items, setItems] = useState(sampleFilter.items)
  const picked = items.find((i) => i.checked)
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.card)}>
        <Menu
          {...sampleFilter}
          items={items}
          triggerLabel={picked?.label}
          onPick={(id) => setItems((xs) => xs.map((x) => ({ ...x, checked: x.id === id })))}
        />
        <Menu {...sampleActions} open />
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
    alignItems: "flex-start",
    paddingBlock: 32,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, -apple-system, sans-serif",
  },
  card: { boxSizing: "border-box", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, width: 420, maxWidth: "100%", minHeight: 200, padding: 20, borderRadius: 20, backgroundColor: "#FFFFFF" },
})
