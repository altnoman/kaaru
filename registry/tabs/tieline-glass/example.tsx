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
      <Tabs {...sample} value={value} onChange={setValue} />
    </div>
  )
}

const styles = stylex.create({
  // Tieline's page behind these pills: on desktop the cool sky, lilac and aqua wash at the top of
  // the page, where they sit beside the title; on phones the warm canvas with its faint ambient
  // light, where they sit as a chip row between the cards.
  page: {
    boxSizing: "border-box",
    width: "100%",
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr)",
    justifyItems: "start",
    paddingBlock: 24,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#F5F4EE",
    backgroundImage: {
      default:
        "radial-gradient(55% 95% at 22% 0%, rgba(140, 206, 246, 0.6), transparent 70%), radial-gradient(45% 90% at 88% 0%, rgba(186, 170, 246, 0.55), transparent 72%), radial-gradient(35% 70% at 58% 10%, rgba(160, 226, 236, 0.4), transparent 70%)",
      [PHONE]:
        "radial-gradient(50% 45% at 8% 70%, rgba(140, 206, 246, 0.3), transparent 70%), radial-gradient(45% 45% at 95% 92%, rgba(186, 170, 246, 0.3), transparent 70%), radial-gradient(35% 35% at 55% 45%, rgba(160, 226, 236, 0.18), transparent 70%)",
    },
    backgroundSize: { default: "100% 560px", [PHONE]: "100% 100%" },
    backgroundRepeat: "no-repeat",
    backgroundPosition: { default: "0 -64px", [PHONE]: "0 0" },
  },
})
