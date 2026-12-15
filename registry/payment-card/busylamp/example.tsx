import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { PaymentCard } from "./component"

/** The card on Busylamp's cool gray canvas with its warm bloom: at its own 280px and small. */
export default function Example() {
  return (
    <div {...stylex.props(styles.canvas)}>
      <PaymentCard {...sample} />
      <PaymentCard {...sample} width={96} />
    </div>
  )
}

const styles = stylex.create({
  canvas: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "flex-end",
    gap: 16,
    padding: 20,
    borderRadius: 28,
    backgroundColor: "#E3E4E6",
    backgroundImage: "radial-gradient(70% 90% at 100% 0%, rgba(242,196,107,.75) 0%, rgba(242,196,107,.3) 45%, rgba(242,196,107,0) 100%)",
  },
})
