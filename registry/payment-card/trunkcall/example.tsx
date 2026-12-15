import * as stylex from "@stylexjs/stylex"

import { paymentCardBrands, sample } from "../_contract"
import { PaymentCard } from "./component"

/** Every brand on Trunkcall's cream-to-sage ground. */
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
    gap: 16,
    padding: 24,
    backgroundColor: "#F7F4EA",
    backgroundImage: "linear-gradient(160deg, #F7F4EA 0%, #E7EBDE 100%)",
    fontFamily: "inherit",
  },
})
