import * as stylex from "@stylexjs/stylex"

import { paymentCardBrands, sample } from "../_contract"
import { PaymentCard } from "./component"

/** Every brand on Loopback's pale gray page. */
export default function Example() {
  return (
    <div {...stylex.props(styles.canvas)}>
      {paymentCardBrands.map((brand) => (
        <PaymentCard key={brand} {...sample} brand={brand} label={undefined} width={240} />
      ))}
    </div>
  )
}

const styles = stylex.create({
  canvas: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: 16,
    padding: 20,
    borderRadius: 4,
    backgroundColor: "#F6F6F6",
  },
})
