import * as stylex from "@stylexjs/stylex"

import { paymentCardBrands, sample } from "../_contract"
import { PaymentCard } from "./component"

/** Every brand on Busylamp's cool gray canvas with its warm bloom. */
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
    borderRadius: 28,
    backgroundColor: "#E3E4E6",
    backgroundImage: "radial-gradient(70% 90% at 100% 0%, rgba(242,196,107,.75) 0%, rgba(242,196,107,.3) 45%, rgba(242,196,107,0) 100%)",
  },
})
