import * as stylex from "@stylexjs/stylex"

import { paymentCardBrands, sample } from "../_contract"
import { PaymentCard } from "./component"

/** Every brand on Patchbay's warm lilac-gray canvas. */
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
    backgroundColor: "#ECE9EE",
    backgroundImage:
      "radial-gradient(60% 50% at 100% 0%, rgba(218,214,236,.95) 0%, rgba(218,214,236,0) 70%), radial-gradient(50% 40% at 0% 100%, rgba(253,227,231,.9) 0%, rgba(253,227,231,0) 70%)",
    fontFamily: "inherit",
  },
})
