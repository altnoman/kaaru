import * as stylex from "@stylexjs/stylex"

import { paymentCardBrands, sample } from "../_contract"
import { PaymentCard } from "./component"

/** Every brand on Dialplan's frosted alert card over the luminous gray canvas, then the card at the size the alert draws it. */
export default function Example() {
  return (
    <div {...stylex.props(s.page)}>
      <div {...stylex.props(s.panel)}>
        {paymentCardBrands.map((brand) => (
          <PaymentCard key={brand} {...sample} brand={brand} label={undefined} width={180} />
        ))}
        <PaymentCard {...sample} last4="4417" label={undefined} />
      </div>
    </div>
  )
}

const s = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: "100%",
    padding: 24,
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    fontFamily: "Outfit, ui-sans-serif, system-ui, -apple-system, sans-serif",
  },
  panel: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 24,
    padding: 20,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.62)",
  },
})
