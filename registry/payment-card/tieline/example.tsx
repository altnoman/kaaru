import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { PaymentCard } from "./component"

/** The card in Tieline's gray "card expires" capsule, inside its lighter frosted band: at its own 108px and enlarged. */
export default function Example() {
  return (
    <div {...stylex.props(styles.capsule)}>
      <div {...stylex.props(styles.band)}>
        <PaymentCard {...sample} />
      </div>
      <div {...stylex.props(styles.band)}>
        <PaymentCard {...sample} width={260} />
      </div>
    </div>
  )
}

const styles = stylex.create({
  capsule: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 16,
    padding: 16,
    borderRadius: 28,
    backgroundColor: "#6F746F",
    backgroundImage:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0) 30%), radial-gradient(60% 90% at 10% 0%, rgba(168, 174, 164, 0.9) 0%, rgba(176, 182, 172, 0) 70%), radial-gradient(50% 110% at 95% 100%, rgba(170, 128, 112, 0.75) 0%, rgba(170, 128, 112, 0) 70%), radial-gradient(45% 80% at 55% 60%, rgba(120, 128, 140, 0.8) 0%, rgba(120, 128, 140, 0) 70%)",
  },
  band: {
    display: "grid",
    padding: 10,
    borderRadius: 22,
    backgroundImage: "linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%)",
  },
})
