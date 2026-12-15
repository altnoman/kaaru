import * as stylex from "@stylexjs/stylex"

import { paymentCardBrands, sample } from "../_contract"
import { PaymentCard } from "./component"

const DIGITS = ["4421", "5530", "1009", "8817", "2046", "7314"]

/** Every brand on Keepalive's soft gray canvas. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      {paymentCardBrands.map((brand, i) => (
        <PaymentCard key={brand} {...sample} label={undefined} brand={brand} last4={DIGITS[i]} width={240} />
      ))}
    </div>
  )
}

const styles = stylex.create({
  page: { display: "flex", flexWrap: "wrap", gap: 16, padding: 20, backgroundColor: "#EEEEEE" },
})
