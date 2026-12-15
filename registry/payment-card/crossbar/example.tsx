import { sample } from "../_contract"
import { PaymentCard } from "./component"

/** The card at its own 280px. */
export default function Example() {
  return <PaymentCard {...sample} />
}
