import * as stylex from "@stylexjs/stylex"

import { paymentCardBrands, sample } from "../_contract"
import { PaymentCard } from "./component"

/** Every brand on Backhaul's cool gray page, at a size that fits two to a row. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      {paymentCardBrands.map((brand) => (
        <PaymentCard key={brand} {...sample} label={undefined} brand={brand} width={240} />
      ))}
    </div>
  )
}

const styles = stylex.create({
  page: {
    display: "flex",
    flexWrap: "wrap",
    gap: 16,
    padding: 20,
    borderRadius: 22,
    backgroundColor: "#F5F5F7",
  },
})
