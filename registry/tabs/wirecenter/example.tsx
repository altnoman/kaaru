"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Tabs } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  const [tab, setTab] = useState(sample.value)
  const [product, setProduct] = useState("all")
  return (
    <div {...stylex.props(styles.page)}>
      {/* A white card on the mint canvas, below the fold. */}
      <div {...stylex.props(styles.panel)}>
        <Tabs
          label="Product"
          items={[
            { id: "all", label: "All" },
            { id: "voice", label: "Voice" },
            { id: "messaging", label: "Messaging" },
            { id: "ai", label: "AI agents" },
          ]}
          value={product}
          onChange={setProduct}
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
    backgroundColor: "#ECEFEC",
    backgroundImage: "radial-gradient(circle at 1px 1px, #D3D9D4 1px, transparent 1.4px)",
    backgroundSize: "16px 16px",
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
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E0E5E1",
  },
})
