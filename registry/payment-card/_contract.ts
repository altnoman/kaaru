/**
 * Who issues or carries the card. Each variant draws every brand in its own look:
 * - visa, amex: the printed wordmark ("VISA", "AMEX" in its box)
 * - mastercard, paypal: the Hugeicons MasterCardIcon / PaypalIcon in the look's ink
 * - applepay, googlepay: a wallet card, the Hugeicons AppleIcon / GoogleIcon followed by "Pay"
 */
export type PaymentCardBrand = "visa" | "mastercard" | "amex" | "applepay" | "googlepay" | "paypal"

export const paymentCardBrands: PaymentCardBrand[] = ["visa", "mastercard", "amex", "applepay", "googlepay", "paypal"]

/** Every payment-card variant takes these props: the card on file, drawn as a card. */
export type PaymentCardProps = {
  /** Which brand mark to draw. Defaults to "visa". */
  brand?: PaymentCardBrand
  /** The last four digits of the card number. */
  last4: string
  /** Expiry as printed on the card, e.g. "12/26". */
  expires: string
  /** Printed instead of the brand mark when set, e.g. "DISCOVER" for a brand the list doesn't carry. */
  network?: string
  /** The words above the expiry. Defaults to "Valid thru". */
  expiresLabel?: string
  /** Drawn width in px; the height follows the card's 1.586 ratio. Each variant has its own default. */
  width?: number
  /** Read out instead of the drawn text, e.g. "Visa ending 4421, expires December 2026". */
  label?: string
}

export const sample: PaymentCardProps = {
  brand: "visa",
  last4: "4421",
  expires: "12/26",
  label: "Visa ending 4421, expires December 2026",
}
