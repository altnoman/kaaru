"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import { sample, sampleActions } from "../_contract"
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
      {/* The scope pill in the top bar over the night photo. */}
      <Menu
        {...sample}
        tone="glass"
        items={items}
        triggerLabel={items.find((it) => it.checked)?.label}
        open={open}
        onOpenChange={setOpen}
        onPick={setPick}
      />
      {/* A ⋯ on the sage traffic tile. */}
      <div {...stylex.props(styles.sage)}>
        <Menu {...sampleActions} tone="tile" />
      </div>
    </div>
  )
}

const styles = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: 420,
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 16,
    paddingBlock: 24,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#0B0F12",
    backgroundImage:
      "linear-gradient(180deg, rgba(6,10,12,.62) 0%, rgba(6,10,12,.34) 14%, rgba(6,10,12,.12) 32%, rgba(6,10,12,.08) 70%, rgba(6,10,12,.16) 100%), linear-gradient(90deg, rgba(6,10,12,.22) 0%, transparent 26%, transparent 74%, rgba(6,10,12,.22) 100%), url(/looks/wirecenter-backdrop.jpg)",
    backgroundSize: "cover",
    backgroundPosition: { default: "50% 50%", [PHONE]: "58% 0%" },
    fontFamily: "var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif",
  },
  sage: {
    display: "flex",
    padding: 20,
    borderRadius: { default: 28, [PHONE]: 22 },
    backgroundColor: "rgba(225,240,232,.17)",
    backgroundImage:
      "radial-gradient(46% 42% at 100% 0%, rgba(190,225,208,.20) 0%, transparent 100%), linear-gradient(160deg, rgba(225,240,232,.17) 0%, rgba(225,240,232,.12) 70%, rgba(225,240,232,.17) 100%)",
    backdropFilter: "blur(32px)",
    WebkitBackdropFilter: "blur(32px)",
  },
})
