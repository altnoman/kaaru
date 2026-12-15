import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { PaymentCard } from "./component"

/** The card on Multiplex's warm canvas: at its own 280px and small, as it sits in a billing row. */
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
    borderRadius: 22,
    backgroundColor: "#EEEEEB",
  },
})
