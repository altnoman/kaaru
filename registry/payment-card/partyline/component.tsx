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
 * A near-black card that separates by value, not lines: a lighter diagonal band over the
 * stock, a graphite chip, thin light numerals ending in the small green tick, and the brand
 * in warm white. Below 100px wide only the last group of dots stays.
 */
export function PaymentCard({ brand = "visa", last4, expires, network, expiresLabel = "Valid thru", width = BASE, label }: PaymentCardProps) {
  const k = width / BASE
  const read = label ?? `${network ?? NAMES[brand]} ending ${last4}, ${expiresLabel.toLowerCase()} ${expires}`
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <span aria-hidden="true" {...stylex.props(s.band)} />
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 30 22" {...stylex.props(s.chip)}>
          <rect x="0.6" y="0.6" width="28.8" height="20.8" rx="5" fill="#2A292D" stroke="#3A383D" strokeWidth="1.2" />
          <path
            d="M0.6 7.5H9.5V14.5H0.6M29.4 7.5H20.5V14.5H29.4M9.5 11H20.5M15 0.6V7.5M15 14.5V21.4M9.5 7.5Q15 5 20.5 7.5M9.5 14.5Q15 17 20.5 14.5"
            fill="none"
            stroke="#8A8790"
            strokeWidth="0.8"
            strokeLinecap="round"
          />
        </svg>
        <svg viewBox="0 0 12 14" {...stylex.props(s.wave)}>
          <path d="M2 4.5Q4 7 2 9.5M5 3Q8 7 5 11M8 1.5Q12 7 8 12.5" fill="none" stroke="#A6A3AB" strokeWidth="1" strokeLinecap="round" />
        </svg>
      </span>
      <span aria-hidden="true" {...stylex.props(s.pan)}>
        <span {...stylex.props(s.dots)}>{width >= 100 ? "•••• •••• •••• " : "•••• "}</span>
        {last4}
        <span {...stylex.props(s.tick)} />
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
              strokeWidth={1.5}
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
    borderRadius: "calc(20 * var(--card-u))",
    overflow: "hidden",
    backgroundColor: "#1C1B1F",
    color: "#F5F4F2",
    fontFamily: "inherit",
  },
  // The raised surface: a lighter value band cut on a diagonal, the way Partyline lifts a tile.
  band: {
    position: "absolute",
    inset: 0,
    backgroundImage: "linear-gradient(118deg, rgba(255,255,255,0) 0 54%, #222021 54% 100%)",
  },
  top: { position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { display: "block", width: "calc(30 * var(--card-u))", height: "calc(22 * var(--card-u))" },
  wave: { display: "block", width: "calc(12 * var(--card-u))", height: "calc(14 * var(--card-u))" },
  pan: {
    position: "relative",
    alignSelf: "center",
    display: "flex",
    alignItems: "flex-start",
    fontSize: "calc(16 * var(--card-u))",
    fontWeight: 300,
    letterSpacing: "0.06em",
    lineHeight: 1,
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  dots: { whiteSpace: "pre", color: "#A6A3AB" },
  // The small tick Partyline puts after a figure.
  tick: {
    width: "calc(2.5 * var(--card-u))",
    height: "calc(10 * var(--card-u))",
    marginLeft: "calc(4 * var(--card-u))",
    borderRadius: "calc(2 * var(--card-u))",
    backgroundColor: "#6ECC64",
  },
  foot: { position: "relative", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "calc(8 * var(--card-u))" },
  exp: { display: "grid", gap: "calc(3 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(8 * var(--card-u))", fontWeight: 300, color: "#A6A3AB", whiteSpace: "nowrap" },
  expValue: { fontSize: "calc(12 * var(--card-u))", fontWeight: 400, letterSpacing: "0.04em", fontVariantNumeric: "tabular-nums" },
  visa: { fontSize: "calc(19 * var(--card-u))", fontStyle: "italic", fontWeight: 800, letterSpacing: "0.02em", lineHeight: 1 },
  amex: {
    paddingBlock: "calc(3 * var(--card-u))",
    paddingInline: "calc(6 * var(--card-u))",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#8A8790",
    borderRadius: "calc(5 * var(--card-u))",
    fontSize: "calc(10 * var(--card-u))",
    fontWeight: 600,
    letterSpacing: "0.12em",
    lineHeight: 1,
  },
  // Two overlapping rings, drawn in the card's ink: the left solid, the right at 55%.
  mc: { display: "block", width: "calc(29 * var(--card-u))", height: "calc(18 * var(--card-u))" },
  lockup: { display: "inline-flex", alignItems: "center", gap: "calc(3 * var(--card-u))", fontSize: "calc(14 * var(--card-u))", fontWeight: 500, lineHeight: 1 },
  word: { fontSize: "calc(13 * var(--card-u))", fontWeight: 600, letterSpacing: "0.06em", lineHeight: 1 },
})
