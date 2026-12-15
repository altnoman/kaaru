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
 * A big-radius white card for the soft gray canvas: the chip on a pale raised tile, bold ink
 * numerals, AMEX in Keepalive's black count chip, and the warm yellow-to-coral capacity bar
 * running along the bottom edge. Below 100px wide only the last group of dots stays.
 */
export function PaymentCard({ brand = "visa", last4, expires, network, expiresLabel = "Valid thru", width = BASE, label }: PaymentCardProps) {
  const k = width / BASE
  const read = label ?? `${network ?? NAMES[brand]} ending ${last4}, ${expiresLabel.toLowerCase()} ${expires}`
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <span {...stylex.props(s.tile)}>
          <svg viewBox="0 0 30 22" {...stylex.props(s.chip)}>
            <rect x="0.6" y="0.6" width="28.8" height="20.8" rx="6" fill="#FFFFFF" stroke="#B5B5B6" strokeWidth="1.2" />
            <path
              d="M0.6 7.5H9.5V14.5H0.6M29.4 7.5H20.5V14.5H29.4M9.5 11H20.5M15 0.6V7.5M15 14.5V21.4"
              fill="none"
              stroke="#B5B5B6"
              strokeWidth="1"
              strokeLinecap="round"
            />
          </svg>
        </span>
        <svg viewBox="0 0 12 14" {...stylex.props(s.wave)}>
          <path d="M2 4.5Q4 7 2 9.5M5 3Q8 7 5 11M8 1.5Q12 7 8 12.5" fill="none" stroke="#111111" strokeWidth="1.3" strokeLinecap="round" />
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
              strokeWidth={1.7}
              color="currentColor"
            />
            {brand === "paypal" ? "PayPal" : "Pay"}
          </span>
        )}
      </span>
      <span aria-hidden="true" {...stylex.props(s.bar)} />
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
    paddingTop: "calc(14 * var(--card-u))",
    paddingBottom: "calc(20 * var(--card-u))",
    paddingInline: "calc(18 * var(--card-u))",
    borderRadius: "calc(22 * var(--card-u))",
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    color: "#111111",
    fontFamily: "inherit",
  },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  // The chip sits on Keepalive's pale raised tile.
  tile: {
    display: "grid",
    placeItems: "center",
    paddingBlock: "calc(5 * var(--card-u))",
    paddingInline: "calc(7 * var(--card-u))",
    borderRadius: "calc(12 * var(--card-u))",
    backgroundColor: "#F7F8F3",
  },
  chip: { display: "block", width: "calc(28 * var(--card-u))", height: "calc(20.5 * var(--card-u))" },
  wave: { display: "block", width: "calc(12 * var(--card-u))", height: "calc(14 * var(--card-u))" },
  pan: {
    alignSelf: "center",
    fontSize: "calc(16 * var(--card-u))",
    fontWeight: 600,
    letterSpacing: "0.04em",
    lineHeight: 1,
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  dots: { whiteSpace: "pre", color: "#B5B5B6" },
  foot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "calc(8 * var(--card-u))" },
  exp: { display: "grid", gap: "calc(3 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(8 * var(--card-u))", fontWeight: 500, color: "#696969", whiteSpace: "nowrap" },
  expValue: { fontSize: "calc(12 * var(--card-u))", fontWeight: 600, letterSpacing: "0.02em", fontVariantNumeric: "tabular-nums" },
  visa: { fontSize: "calc(19 * var(--card-u))", fontStyle: "italic", fontWeight: 800, letterSpacing: "0.01em", lineHeight: 1 },
  // Keepalive's black count chip.
  amex: {
    paddingBlock: "calc(4 * var(--card-u))",
    paddingInline: "calc(8 * var(--card-u))",
    borderRadius: "calc(99 * var(--card-u))",
    backgroundColor: "#111111",
    color: "#FFFFFF",
    fontSize: "calc(10 * var(--card-u))",
    fontWeight: 700,
    letterSpacing: "0.1em",
    lineHeight: 1,
  },
  // Two overlapping rings, drawn in the card's ink: the left solid, the right at 55%.
  mc: { display: "block", width: "calc(29 * var(--card-u))", height: "calc(18 * var(--card-u))" },
  lockup: { display: "inline-flex", alignItems: "center", gap: "calc(3 * var(--card-u))", fontSize: "calc(14 * var(--card-u))", fontWeight: 700, lineHeight: 1 },
  word: { fontSize: "calc(13 * var(--card-u))", fontWeight: 700, letterSpacing: "0.04em", lineHeight: 1 },
  // The warm capacity bar from Keepalive's meters, as the card's bottom edge.
  bar: {
    position: "absolute",
    insetInline: 0,
    bottom: 0,
    height: "calc(6 * var(--card-u))",
    backgroundImage: "linear-gradient(90deg, #FDD63E, #FBA94C 60%, #E9675A)",
  },
})
