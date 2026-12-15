import * as stylex from "@stylexjs/stylex"

import { paymentCardBrands, sample } from "../_contract"
import { PaymentCard } from "./component"

/** Every brand on Ratedeck's soft sky-and-peach wash. */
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
    backgroundColor: "#EEF2F5",
    backgroundImage: "radial-gradient(60% 70% at 85% 10%, rgba(159,214,228,.7) 0%, rgba(159,214,228,0) 70%), radial-gradient(55% 60% at 10% 100%, rgba(255,217,160,.6) 0%, rgba(255,217,160,0) 70%)",
    fontFamily: "inherit",
  },
})
