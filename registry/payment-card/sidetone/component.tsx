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

/** The card's own drawing is 240px wide; every size below is that drawing's px, scaled by the width. */
const BASE = 240

/**
 * A solid charcoal card for the black canvas: an acid-lime chip with dark contacts, a hatched
 * panel down the right like Sidetone's meter remainder, bold white numerals and the brand in
 * white. Below 100px wide only the last group of dots stays.
 */
export function PaymentCard({ brand = "visa", last4, expires, network, expiresLabel = "Valid thru", width = BASE, label }: PaymentCardProps) {
  const k = width / BASE
  const read = label ?? `${network ?? NAMES[brand]} ending ${last4}, ${expiresLabel.toLowerCase()} ${expires}`
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <span aria-hidden="true" {...stylex.props(s.hatch)} />
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 30 22" {...stylex.props(s.chip)}>
          <rect x="0" y="0" width="30" height="22" rx="6" fill="#d7ff00" />
          <path
            d="M0 7.5H9.5V14.5H0M30 7.5H20.5V14.5H30M9.5 11H20.5M15 0V7.5M15 14.5V22M9.5 7.5Q15 5 20.5 7.5M9.5 14.5Q15 17 20.5 14.5"
            fill="none"
            stroke="#222222"
            strokeWidth="1"
          />
        </svg>
        <svg viewBox="0 0 12 14" {...stylex.props(s.wave)}>
          <path d="M2 4.5Q4 7 2 9.5M5 3Q8 7 5 11M8 1.5Q12 7 8 12.5" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </span>
      <span aria-hidden="true" {...stylex.props(s.pan)}>
        <span {...stylex.props(s.dots)}>{width >= 100 ? "•••• •••• •••• " : "•••• "}</span>
        {last4}
      </span>
      <span aria-hidden="true" {...stylex.props(s.foot)}>
        <span {...stylex.props(s.exp)}>
          <span {...stylex.props(s.expLabel)}>{expiresLabel}</span>
          <span {...stylex.props(s.expValue)}>{expires}</span>
        </span>
        {network ? (
          <span {...stylex.props(s.word)}>{network}</span>
        ) : brand === "visa" ? (
          <span {...stylex.props(s.visa)}>VISA</span>
        ) : brand === "amex" ? (
          <span {...stylex.props(s.amex)}>AMEX</span>
        ) : brand === "mastercard" ? (
          <svg viewBox="0 0 32 20" {...stylex.props(s.mc)}>
            <circle cx="10" cy="10" r="10" fill="currentColor" />
            <circle cx="22" cy="10" r="10" fill="currentColor" fillOpacity="0.55" />
          </svg>
        ) : (
          <span {...stylex.props(s.lockup)}>
            <HugeiconsIcon
              icon={brand === "paypal" ? PaypalIcon : brand === "applepay" ? AppleIcon : GoogleIcon}
              size={Math.round(17 * k)}
              strokeWidth={1.9}
              color="currentColor"
            />
            {brand === "paypal" ? "PayPal" : "Pay"}
          </span>
        )}
      </span>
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
    alignContent: "space-between",
    aspectRatio: "1.586",
    paddingBlock: "calc(16 * var(--card-u))",
    paddingInline: "calc(18 * var(--card-u))",
    borderRadius: "calc(22 * var(--card-u))",
    overflow: "hidden",
    backgroundColor: "#222222",
    color: "#ffffff",
    fontFamily: "inherit",
  },
  // Sidetone's hatched remainder, as a panel down the card's right side.
  hatch: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    width: "38%",
    borderTopLeftRadius: "calc(22 * var(--card-u))",
    borderBottomLeftRadius: "calc(22 * var(--card-u))",
    backgroundImage:
      "repeating-linear-gradient(-45deg, #3d3e36 0 calc(3 * var(--card-u)), transparent calc(3 * var(--card-u)) calc(7 * var(--card-u)))",
  },
  top: { position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { display: "block", width: "calc(30 * var(--card-u))", height: "calc(22 * var(--card-u))" },
  wave: { display: "block", width: "calc(12 * var(--card-u))", height: "calc(14 * var(--card-u))" },
  pan: {
    position: "relative",
    alignSelf: "center",
    fontSize: "calc(16 * var(--card-u))",
    fontWeight: 700,
    letterSpacing: "0.04em",
    lineHeight: 1,
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  dots: { whiteSpace: "pre", color: "#9e9e9e" },
  foot: { position: "relative", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "calc(8 * var(--card-u))" },
  exp: { display: "grid", gap: "calc(3 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(8 * var(--card-u))", fontWeight: 500, color: "#9e9e9e", whiteSpace: "nowrap" },
  expValue: { fontSize: "calc(12 * var(--card-u))", fontWeight: 700, letterSpacing: "0.03em", fontVariantNumeric: "tabular-nums" },
  visa: { fontSize: "calc(20 * var(--card-u))", fontStyle: "italic", fontWeight: 900, letterSpacing: "0.01em", lineHeight: 1 },
  // Sidetone's charcoal knob pill.
  amex: {
    paddingBlock: "calc(4 * var(--card-u))",
    paddingInline: "calc(8 * var(--card-u))",
    borderRadius: "calc(99 * var(--card-u))",
    backgroundColor: "#333333",
    fontSize: "calc(10 * var(--card-u))",
    fontWeight: 700,
    letterSpacing: "0.1em",
    lineHeight: 1,
  },
  // Two overlapping rings, drawn in the card's ink: the left solid, the right at 55%.
  mc: { display: "block", width: "calc(29 * var(--card-u))", height: "calc(18 * var(--card-u))" },
  lockup: { display: "inline-flex", alignItems: "center", gap: "calc(3 * var(--card-u))", fontSize: "calc(14 * var(--card-u))", fontWeight: 700, lineHeight: 1 },
  word: { fontSize: "calc(13 * var(--card-u))", fontWeight: 700, letterSpacing: "0.04em", lineHeight: 1 },
})
