import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { AppleIcon, GoogleIcon, PaypalIcon } from "@hugeicons/core-free-icons"
import type { PaymentCardBrand, PaymentCardProps } from "../_contract"

/** Read-out names for the aria-label. */
const NAMES: Record<PaymentCardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  applepay: "Apple Pay",
  googlepay: "Google Pay",
  paypal: "PayPal",
}

/** The card's own drawing is 280px wide; every size below is that drawing's px, scaled by the width. */
const BASE = 280

/**
 * Linen's ink as card stock with a fine woven texture: a pale linen chip with ink contacts, a thin
 * contactless mark, the masked number in firm tabular figures, a dashed ink rule like Linen's plan
 * marker, then the expiry and the brand mark in white. Below 100px wide only the last group of dots stays.
 */
export function PaymentCard({
  brand = "visa",
  last4,
  expires,
  network,
  expiresLabel = "Valid thru",
  width = BASE,
  label,
}: PaymentCardProps) {
  const u = width / BASE
  const read = label ?? `${network ?? NAMES[brand]} ending ${last4}, ${expiresLabel.toLowerCase()} ${expires}`
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 40 30" {...stylex.props(s.chip)}>
          <rect x="0" y="0" width="40" height="30" rx="6" fill="#E9E5DC" />
          <path
            d="M0 10.5H13V19.5H0M40 10.5H27V19.5H40M13 15H27M20 0V10.5M20 19.5V30M13 10.5Q20 7.5 27 10.5M13 19.5Q20 22.5 27 19.5"
            fill="none"
            stroke="#A9A293"
            strokeWidth="0.9"
          />
        </svg>
        <svg viewBox="0 0 20 24" {...stylex.props(s.wave)}>
          <path d="M3 8Q6 12 3 16M8 5Q13 12 8 19M13 2Q20 12 13 22" fill="none" stroke="rgba(255,255,255,.75)" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      </span>
      <span aria-hidden="true" {...stylex.props(s.pan)}>
        {width >= 100 ? <span {...stylex.props(s.mask)}>•••• •••• </span> : null}
        <span {...stylex.props(s.mask)}>•••• </span>
        {last4}
      </span>
      <span aria-hidden="true" {...stylex.props(s.foot)}>
        <span {...stylex.props(s.exp)}>
          <span {...stylex.props(s.expLabel)}>{expiresLabel}</span>
          <span {...stylex.props(s.expValue)}>{expires}</span>
        </span>
        <Mark brand={brand} network={network} u={u} />
      </span>
    </span>
  )
}

function Mark({ brand, network, u }: { brand: PaymentCardBrand; network?: string; u: number }) {
  if (network) return <span {...stylex.props(s.word)}>{network}</span>
  if (brand === "visa") return <span {...stylex.props(s.visa)}>VISA</span>
  if (brand === "amex") return <span {...stylex.props(s.amex)}>AMEX</span>
  if (brand === "mastercard")
    return (
      <svg viewBox="0 0 38 24" {...stylex.props(s.mc)}>
        <circle cx="12" cy="12" r="12" fill="currentColor" />
        <circle cx="26" cy="12" r="12" fill="currentColor" fillOpacity="0.55" />
      </svg>
    )
  const icon = brand === "paypal" ? PaypalIcon : brand === "applepay" ? AppleIcon : GoogleIcon
  return (
    <span {...stylex.props(s.lockup)}>
      <HugeiconsIcon icon={icon} size={Math.max(8, 18 * u)} strokeWidth={1.5} color="currentColor" />
      <span {...stylex.props(s.word)}>{brand === "paypal" ? "PayPal" : "Pay"}</span>
    </span>
  )
}

const s = stylex.create({
  size: (width: number) => ({ width, "--card-u": `${width / BASE}px` }),
  card: {
    position: "relative",
    boxSizing: "border-box",
    display: "grid",
    gridTemplateRows: "auto 1fr auto",
    aspectRatio: "1.586",
    paddingBlock: "calc(18 * var(--card-u))",
    paddingInline: "calc(20 * var(--card-u))",
    borderRadius: "calc(16 * var(--card-u))",
    overflow: "hidden",
    // Linen ink, woven: faint warp and weft threads over a soft top-left lift.
    backgroundColor: "#2A3342",
    backgroundImage:
      "repeating-linear-gradient(0deg, rgba(255,255,255,.045) 0 1px, rgba(255,255,255,0) 1px 3px), repeating-linear-gradient(90deg, rgba(255,255,255,.035) 0 1px, rgba(255,255,255,0) 1px 3px), linear-gradient(155deg, #374256 0%, #2A3342 55%, #232B38 100%)",
    color: "#FFFFFF",
    fontFamily: "inherit",
  },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { width: "calc(38 * var(--card-u))", height: "calc(28.5 * var(--card-u))", display: "block" },
  wave: { width: "calc(14 * var(--card-u))", height: "calc(17 * var(--card-u))", display: "block" },
  pan: {
    alignSelf: "center",
    fontSize: "calc(19 * var(--card-u))",
    fontWeight: 500,
    letterSpacing: "0.04em",
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  mask: { color: "rgba(255,255,255,.55)" },
  foot: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "calc(8 * var(--card-u))",
    paddingTop: "calc(10 * var(--card-u))",
    borderTopWidth: 1,
    borderTopStyle: "dashed",
    borderTopColor: "rgba(255,255,255,.28)",
  },
  exp: { display: "grid", gap: "calc(3 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(10 * var(--card-u))", color: "rgba(255,255,255,.6)", whiteSpace: "nowrap" },
  expValue: { fontSize: "calc(14 * var(--card-u))", fontWeight: 500, fontVariantNumeric: "tabular-nums" },
  visa: { fontSize: "calc(22 * var(--card-u))", fontStyle: "italic", fontWeight: 800, letterSpacing: "0.01em", lineHeight: 1 },
  amex: {
    paddingBlock: "calc(3 * var(--card-u))",
    paddingInline: "calc(6 * var(--card-u))",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.7)",
    borderRadius: "calc(4 * var(--card-u))",
    fontSize: "calc(11 * var(--card-u))",
    fontWeight: 600,
    letterSpacing: "0.1em",
    lineHeight: 1,
  },
  mc: { width: "calc(36 * var(--card-u))", height: "calc(22.7 * var(--card-u))", display: "block" },
  lockup: { display: "inline-flex", alignItems: "center", gap: "calc(4 * var(--card-u))", lineHeight: 1 },
  word: { fontSize: "calc(15 * var(--card-u))", fontWeight: 600, letterSpacing: "-0.01em", lineHeight: 1, whiteSpace: "nowrap" },
})
