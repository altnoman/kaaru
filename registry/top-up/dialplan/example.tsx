"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { BankIcon, CreditCardIcon, PaypalIcon } from "@hugeicons/core-free-icons"

import { TopUp } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The add funds sheet over Dialplan's luminous canvas and the sheet's warm scrim. */
export default function Example() {
  const [open, setOpen] = useState(true)
  return (
    <div {...stylex.props(styles.stage)}>
      <div aria-hidden {...stylex.props(styles.scrim)} />
      <div {...stylex.props(styles.slot)}>
        <TopUp
          open={open}
          onOpenChange={setOpen}
          presentation="inline"
          title="Add funds"
          subtitle="Available now $6,700. Minimum top-up $30."
          currency="USD"
          presets={[
            { id: "gap", label: "$2,140", amount: 2140, detail: "Covers Dec 22–28" },
            { id: "auto", label: "$3,000", amount: 3000, detail: "One auto top-up" },
            { id: "due", label: "$1,190", amount: 1190, detail: "Due Dec 29" },
          ]}
          methods={[
            { id: "card", label: "Visa ending 4417", icon: CreditCardIcon },
            { id: "paypal", label: "PayPal", icon: PaypalIcon },
            { id: "wire", label: "Wire transfer", icon: BankIcon },
          ]}
          autoReload={{ on: true, threshold: 500, amount: 3000 }}
        />
      </div>
    </div>
  )
}

const styles = stylex.create({
  stage: {
    position: "relative",
    isolation: "isolate",
    overflow: "hidden",
    width: { default: 464, [PHONE]: "100%" },
    maxWidth: "100%",
    height: { default: 760, [PHONE]: 844 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, -apple-system, sans-serif",
  },
  scrim: { position: "absolute", inset: 0, backgroundColor: "rgba(30,30,28,0.28)" },
  slot: {
    position: "absolute",
    top: { default: 12, [PHONE]: "auto" },
    right: { default: 12, [PHONE]: 0 },
    bottom: { default: 12, [PHONE]: 0 },
    left: { default: 12, [PHONE]: 0 },
    height: { default: "auto", [PHONE]: "92%" },
    display: "flex",
    justifyContent: "flex-end",
  },
})
