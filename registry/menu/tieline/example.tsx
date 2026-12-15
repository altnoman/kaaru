"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Menu } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  // Pick-one menus are controlled: the caller moves the check and renames the trigger.
  const [pick, setPick] = useState(sample.items.find((it) => it.checked)?.id ?? sample.items[0].id)
  // Shown open, so the panel reads in the catalog; it closes and reopens like any other.
  const [open, setOpen] = useState(true)
  const items = sample.items.map((it) => ({ ...it, checked: it.id === pick }))
  return (
    <div {...stylex.props(styles.page)}>
      <Menu
        {...sample}
        items={items}
        triggerLabel={items.find((it) => it.checked)?.label}
        open={open}
        onOpenChange={setOpen}
        onPick={setPick}
      />
    </div>
  )
}

// Tieline's page: the warm canvas under its sky, lilac and aqua wash (the phone wash under 861px).
const styles = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: 356,
    padding: 20,
    backgroundColor: "#F5F4EE",
    backgroundImage: {
      default:
        "radial-gradient(55% 95% at 22% 0%, rgba(140, 206, 246, 0.6), transparent 70%), radial-gradient(45% 90% at 88% 0%, rgba(186, 170, 246, 0.55), transparent 72%), radial-gradient(35% 70% at 58% 10%, rgba(160, 226, 236, 0.4), transparent 70%)",
      [PHONE]:
        "radial-gradient(130% 55% at 100% 0%, rgba(186, 170, 246, 0.65), transparent 70%), radial-gradient(110% 70% at 0% 0%, rgba(140, 206, 246, 0.75), transparent 70%), radial-gradient(70% 50% at 70% 45%, rgba(160, 226, 236, 0.4), transparent 70%)",
    },
    backgroundSize: "100% 560px",
    backgroundRepeat: "no-repeat",
  },
})
