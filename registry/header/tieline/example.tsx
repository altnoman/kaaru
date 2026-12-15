"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Header } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  const [range, setRange] = useState(sample.rangeId)
  return (
    <div {...stylex.props(styles.page)}>
      <Header {...sample} rangeId={range} onRangeChange={setRange} />
    </div>
  )
}

const styles = stylex.create({
  // Tieline's page behind its header: the warm canvas under the cool sky, lilac and aqua wash that
  // lights the top 560px of the page, cut at the height the header sits.
  page: {
    boxSizing: "border-box",
    width: "100%",
    paddingTop: 24,
    paddingBottom: 20,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#F5F4EE",
    backgroundImage: {
      default:
        "radial-gradient(55% 95% at 22% 0%, rgba(140, 206, 246, 0.6), transparent 70%), radial-gradient(45% 90% at 88% 0%, rgba(186, 170, 246, 0.55), transparent 72%), radial-gradient(35% 70% at 58% 10%, rgba(160, 226, 236, 0.4), transparent 70%)",
      [PHONE]:
        "radial-gradient(130% 55% at 100% 0%, rgba(186, 170, 246, 0.65), transparent 70%), radial-gradient(110% 70% at 0% 0%, rgba(140, 206, 246, 0.75), transparent 70%), radial-gradient(70% 50% at 70% 45%, rgba(160, 226, 236, 0.4), transparent 70%)",
    },
    backgroundSize: "100% 560px",
    backgroundRepeat: "no-repeat",
    backgroundPosition: { default: "0 -64px", [PHONE]: "0 -40px" },
  },
})
