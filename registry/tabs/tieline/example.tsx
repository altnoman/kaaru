"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Tabs } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  const [value, setValue] = useState(sample.value)
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.glass)}>
        <Tabs {...sample} value={value} onChange={setValue} />
      </div>
    </div>
  )
}

const styles = stylex.create({
  // Tieline's canvas with its faint sky, lilac and aqua light, and the glass card the pills sit in.
  page: {
    boxSizing: "border-box",
    width: "100%",
    paddingBlock: 24,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#F5F4EE",
    backgroundImage:
      "radial-gradient(50% 45% at 8% 70%, rgba(140, 206, 246, 0.3), transparent 70%), radial-gradient(45% 45% at 95% 92%, rgba(186, 170, 246, 0.3), transparent 70%), radial-gradient(35% 35% at 55% 45%, rgba(160, 226, 236, 0.18), transparent 70%)",
  },
  glass: {
    position: "relative",
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    justifyItems: "start",
    paddingBlock: 18,
    paddingInline: { default: 20, [PHONE]: 18 },
    borderRadius: 22,
    backgroundImage:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 30%), linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.56) 55%, rgba(255, 255, 255, 0.66) 100%)",
    backdropFilter: "blur(24px) saturate(160%)",
    WebkitBackdropFilter: "blur(24px) saturate(160%)",
    "::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage:
        "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.35) 30%, rgba(255, 255, 255, 0.05) 55%, rgba(14, 14, 12, 0.07) 80%, rgba(255, 255, 255, 0.55) 100%)",
      maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
      maskClip: "content-box, border-box",
      maskComposite: "exclude",
      pointerEvents: "none",
    },
  },
})
