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

/* Whisper's tiny stems: heights in card px; the tallest is the one in sky blue. */
const STEMS = [5, 8, 6, 10, 7, 12, 9, 15, 11, 8]
const PEAK = 7

/**
 * A borderless white card for the mist canvas: a mist chip, quiet ink numerals, a row of
 * Whisper's tiny stems beside the contactless mark with the peak in sky blue, and the brand
 * in ink. Below 100px wide only the last group of dots stays.
 */
export function PaymentCard({ brand = "visa", last4, expires, network, expiresLabel = "Valid thru", width = BASE, label }: PaymentCardProps) {
  const k = width / BASE
  const read = label ?? `${network ?? NAMES[brand]} ending ${last4}, ${expiresLabel.toLowerCase()} ${expires}`
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 30 22" {...stylex.props(s.chip)}>
          <rect x="0" y="0" width="30" height="22" rx="6" fill="#E7E7EE" />
          <path
            d="M0 7.5H9.5V14.5H0M30 7.5H20.5V14.5H30M9.5 11H20.5M15 0V7.5M15 14.5V22M9.5 7.5Q15 5 20.5 7.5M9.5 14.5Q15 17 20.5 14.5"
            fill="none"
            stroke="#A9A8C2"
            strokeWidth="0.8"
          />
        </svg>
        <span {...stylex.props(s.right)}>
          <svg viewBox="0 0 58 16" {...stylex.props(s.stems)}>
            {STEMS.map((h, i) => (
              <rect key={i} x={i * 6} y={16 - h} width="2" height={h} rx="1" fill={i === PEAK ? "#2F7CF6" : "#E2E2E9"} />
            ))}
          </svg>
          <svg viewBox="0 0 12 14" {...stylex.props(s.wave)}>
            <path d="M2 4.5Q4 7 2 9.5M5 3Q8 7 5 11M8 1.5Q12 7 8 12.5" fill="none" stroke="#5D5C70" strokeWidth="1.1" strokeLinecap="round" />
          </svg>
        </span>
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
              strokeWidth={1.4}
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
    backgroundColor: "#FFFFFF",
    color: "#15142A",
    fontFamily: "inherit",
  },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { display: "block", width: "calc(30 * var(--card-u))", height: "calc(22 * var(--card-u))" },
  right: { display: "flex", alignItems: "center", gap: "calc(10 * var(--card-u))" },
  stems: { display: "block", width: "calc(58 * var(--card-u))", height: "calc(16 * var(--card-u))" },
  wave: { display: "block", width: "calc(12 * var(--card-u))", height: "calc(14 * var(--card-u))" },
  pan: {
    alignSelf: "center",
    fontSize: "calc(16 * var(--card-u))",
    fontWeight: 400,
    letterSpacing: "0.05em",
    lineHeight: 1,
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  dots: { whiteSpace: "pre", color: "#A9A8C2" },
  foot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "calc(8 * var(--card-u))" },
  exp: { display: "grid", gap: "calc(3 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(8 * var(--card-u))", fontWeight: 400, color: "#5D5C70", whiteSpace: "nowrap" },
  expValue: { fontSize: "calc(12 * var(--card-u))", fontWeight: 500, letterSpacing: "0.03em", fontVariantNumeric: "tabular-nums" },
  visa: { fontSize: "calc(19 * var(--card-u))", fontStyle: "italic", fontWeight: 800, letterSpacing: "0.02em", lineHeight: 1 },
  // Whisper's soft gray pill.
  amex: {
    paddingBlock: "calc(4 * var(--card-u))",
    paddingInline: "calc(8 * var(--card-u))",
    borderRadius: "calc(99 * var(--card-u))",
    backgroundColor: "#F1F1F5",
    fontSize: "calc(10 * var(--card-u))",
    fontWeight: 600,
    letterSpacing: "0.1em",
    lineHeight: 1,
  },
  // Two overlapping rings, drawn in the card's ink: the left solid, the right at 55%.
  mc: { display: "block", width: "calc(29 * var(--card-u))", height: "calc(18 * var(--card-u))" },
  lockup: { display: "inline-flex", alignItems: "center", gap: "calc(3 * var(--card-u))", fontSize: "calc(14 * var(--card-u))", fontWeight: 500, lineHeight: 1 },
  word: { fontSize: "calc(13 * var(--card-u))", fontWeight: 600, letterSpacing: "0.05em", lineHeight: 1 },
})
