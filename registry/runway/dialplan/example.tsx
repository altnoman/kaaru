import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Runway } from "./component"

const PHONE = "@media (max-width: 860px)"

/**
 * The card in its 287 px slot on Dialplan's page, on the luminous gray canvas, with the credit, the
 * pending wire and the renewals due that the source shows.
 */
export default function Example() {
  return (
    <div {...stylex.props(s.page)}>
      <div {...stylex.props(s.col)}>
        <Runway
          {...sample}
          title="Funds"
          subtitle="Available funds against usage and the renewals coming up"
          currency="USD"
          balance={9860}
          credit={2000}
          pending={{ amount: 8000, detail: "Wire transfer sent Dec 14, waiting on confirmation" }}
          due={{ label: "Renewals in the next 30 days", amount: 14870 }}
          burnPerDay={1290}
          burnWindow="last 30 days"
          runwayDays={9}
          autoTopUp={{ enabled: true, threshold: 2000, amount: 3000, method: "Visa ending 4417" }}
          note="Runway counts usage only. Renewals come on top, so the renewals calendar below is where the funds run out first."
          action="Top-ups and invoices"
        />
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
  },
  col: { width: { default: 287, [PHONE]: "100%" }, maxWidth: "100%" },
})
