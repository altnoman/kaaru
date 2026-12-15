/** Every payment-card variant takes these props: the card on file, drawn as a card. */
export type PaymentCardProps = {
  /** The last four digits of the card number. */
  last4: string
  /** Expiry as printed on the card, e.g. "12/26". */
  expires: string
  /** The network name printed on the card. Defaults to "VISA". */
  network?: string
  /** The words above the expiry. Defaults to "Valid thru". */
  expiresLabel?: string
  /** Drawn width in px; the height follows the card's 1.586 ratio. Each variant has its own default. */
  width?: number
  /** Read out instead of the drawn text, e.g. "Visa ending 4421, expires December 2026". */
  label?: string
}

export const sample: PaymentCardProps = {
  last4: "4421",
  expires: "12/26",
  network: "VISA",
  label: "Visa ending 4421, expires December 2026",
}
