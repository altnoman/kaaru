import * as stylex from "@stylexjs/stylex"

import { paymentCardBrands, sample } from "../_contract"
import { PaymentCard } from "./component"

/** Every brand at 240px on Switchboard's near-black control-room ground. */
export default function Example() {
  return (
    <div {...stylex.props(s.page)}>
      {paymentCardBrands.map((brand) => (
        <PaymentCard key={brand} {...sample} brand={brand} label={undefined} width={240} />
      ))}
    </div>
  )
}

const s = stylex.create({
  page: {
    boxSizing: "border-box",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, 240px)",
    justifyContent: "center",
    gap: 16,
    width: "100%",
    padding: 24,
    backgroundColor: "#081014",
  },
})
