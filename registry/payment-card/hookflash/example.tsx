import * as stylex from "@stylexjs/stylex"

import { paymentCardBrands, sample } from "../_contract"
import { PaymentCard } from "./component"

/** Every brand on Hookflash's warm aura. */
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
    padding: 16,
    borderRadius: 28,
    backgroundColor: "#F4EAE5",
    backgroundImage: "radial-gradient(70% 50% at 20% 0%, #FF8A5Ccc, transparent 72%), radial-gradient(60% 50% at 100% 60%, #FFC24Bb3, transparent 70%), radial-gradient(60% 40% at 70% 110%, #F0508A8c, transparent 72%)",
  },
})
