"use client"

import * as stylex from "@stylexjs/stylex"

import type { AlertBoardProps } from "../_contract"
import { AlertBoard } from "./component"

const PHONE = "@media (max-width: 860px)"

/** Dialplan's own items: each with when it bites, its stake and the picture of its data. */
const items: AlertBoardProps["items"] = [
  {
    id: "funds-short",
    when: "Dec 22",
    stake: { value: "$2,140", caption: "short" },
    title: "Funds fall $2,140 short of renewals on Dec 22",
    detail: "1,184 numbers and the 380-channel Standard pool renew that week ($8,840). Numbers that can’t renew are blocked 7 days after they expire.",
    action: "Add funds",
    level: "high",
    picture: { kind: "weeks", weeks: [{ cost: 2960, funds: 11860 }, { cost: 8840, funds: 6700 }, { cost: 1190, funds: 5200 }, { cost: 1880, funds: 6400 }] },
  },
  {
    id: "capacity",
    when: "Last 24 h",
    stake: { value: "412", caption: "calls lost" },
    title: "412 inbound calls failed for lack of channels",
    detail: "In the last 24 hours, mostly on the shared pool between 15:00 and 17:00 UTC, when US and UK traffic overlap.",
    action: "Add channels",
    level: "high",
    picture: {
      kind: "bars",
      values: [138, 132, 115, 108, 104, 107, 148, 228, 292, 318, 351, 357, 304, 282, 331, 375, 343, 288, 236, 170, 128, 128, 133, 116],
      limit: 380,
    },
  },
  {
    id: "port-reject",
    when: "Now",
    stake: { value: "42", caption: "numbers" },
    title: "Port PR-20871 was rejected: 42 German numbers",
    detail: "The losing carrier says the LOA signature doesn’t match the account holder. The FOC date is lost until you resubmit.",
    action: "Resubmit",
    level: "high",
    picture: { kind: "dots", n: 42 },
  },
  {
    id: "port-out",
    when: "By Dec 17",
    stake: { value: "3", caption: "numbers" },
    title: "Confirm or reject a port out by Dec 17",
    detail: "3 Netherlands numbers are being moved to another carrier. Unanswered requests are approved.",
    action: "Review port out",
    level: "high",
    picture: { kind: "dots", n: 3 },
  },
  {
    id: "voice-out-limit",
    when: "~3 hours",
    stake: { value: "84%", caption: "of limit" },
    title: "Outbound trunk “US East” is at 84% of its 24-hour limit",
    detail: "It blocks new calls at 100%, about 3 hours from now at the current rate.",
    action: "Raise limit",
    level: "normal",
    picture: { kind: "meter", pct: 84 },
  },
  {
    id: "registration",
    when: "Before use",
    stake: { value: "37", caption: "numbers" },
    title: "37 numbers are waiting on registration",
    detail: "29 in the UK and 8 in Germany need a verified local address before they take calls.",
    action: "Add address",
    level: "normal",
    picture: { kind: "dots", n: 37 },
  },
  {
    id: "card",
    when: "Next month",
    stake: { value: "4417", caption: "card ending" },
    title: "Your auto top-up card expires in January",
    detail: "Visa ending 4417. Auto top-up stops when it does, and renewals then draw on the balance alone.",
    action: "Update card",
    level: "normal",
    picture: { kind: "card", last4: "4417" },
  },
  {
    id: "api",
    when: "Anytime",
    stake: { value: "4 yrs", caption: "behind" },
    title: "REST API 3 has a newer version",
    detail: "You call 2022-05-10. 2026-04-16 adds emergency calling registration and number history.",
    action: "See changes",
    level: "normal",
    picture: { kind: "versions", from: "2022", to: "2026" },
  },
]

/** The left column of Dialplan's page (330 px) on its luminous gray canvas; the phone shows the grouped list. */
export default function Example() {
  return (
    <div {...stylex.props(s.page)}>
      <div {...stylex.props(s.col)}>
        <AlertBoard title="Needs attention" subtitle="Ordered by what goes offline first" items={items} onShare={() => {}} />
      </div>
    </div>
  )
}

const s = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: "100%",
    padding: { default: 24, [PHONE]: 16 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    fontFamily: "Outfit, ui-sans-serif, system-ui, -apple-system, sans-serif",
    color: "#232322",
  },
  col: { width: { default: 330, [PHONE]: "100%" }, maxWidth: "100%" },
})
