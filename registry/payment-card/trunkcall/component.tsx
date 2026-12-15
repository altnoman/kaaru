import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { AppleIcon, GoogleIcon, PaypalIcon } from "@hugeicons/core-free-icons"

import type { PaymentCardBrand, PaymentCardProps } from "../_contract"

/** The card's own drawing is 280px wide; every size below is that drawing's px, scaled by the width. */
const BASE = 280
const INK = "#1E2812"

const NAMES: Record<PaymentCardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  applepay: "Apple Pay",
  googlepay: "Google Pay",
  paypal: "PayPal",
}

/**
 * Trunkcall's soft lime wallet as a card: faint dashed gridlines over the lime stock, a cream chip
 * drawn in deep olive ink, the masked number in thin Manrope, and a sage glass tray along the bottom
 * that holds the expiry and the brand, both in ink. Below 100px wide only the last group stays.
 */
export function PaymentCard({ brand = "visa", last4, expires, network, expiresLabel = "Valid thru", width = BASE, label }: PaymentCardProps) {
  const u = width / BASE
  const read = label ?? `${network ?? NAMES[brand]} ending ${last4}, ${expiresLabel.toLowerCase()} ${expires}`
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <svg viewBox="0 0 280 177" preserveAspectRatio="xMidYMid slice" aria-hidden="true" {...stylex.props(s.art)}>
        <g stroke={INK} strokeOpacity="0.14" strokeWidth="1" strokeDasharray="3 4">
          <path d="M0 62H280M0 108H280" />
        </g>
      </svg>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 36 27" {...stylex.props(s.chip)}>
          <rect x="0.6" y="0.6" width="34.8" height="25.8" rx="7" fill="#F7F4EA" stroke={INK} strokeWidth="1.2" />
          <path
            d="M0.6 9.5H11.5V17.5H0.6M35.4 9.5H24.5V17.5H35.4M11.5 13.5H24.5M18 0.6V9.5M18 17.5V26.4M11.5 9.5Q18 6.5 24.5 9.5M11.5 17.5Q18 20.5 24.5 17.5"
            fill="none"
            stroke={INK}
            strokeWidth="1"
          />
        </svg>
        <svg viewBox="0 0 16 20" {...stylex.props(s.wave)}>
          <path d="M2.5 7Q5 10 2.5 13M6.5 4.5Q10.5 10 6.5 15.5M10.5 2Q16 10 10.5 18" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </span>
      <span aria-hidden="true" {...stylex.props(s.pan)}>
        {width >= 100 ? <span>•••• •••• •••• </span> : null}
        {last4}
      </span>
      <span aria-hidden="true" {...stylex.props(s.tray)}>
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
  if (brand === "visa") return <span {...stylex.props(s.word)}>VISA</span>
  if (brand === "amex") return <span {...stylex.props(s.amex)}>AMEX</span>
  if (brand === "mastercard")
    return (
      <svg viewBox="0 0 36 22" {...stylex.props(s.mc)}>
        <circle cx="11" cy="11" r="11" fill={INK} />
        <circle cx="24.5" cy="11" r="11" fill={INK} fillOpacity="0.55" stroke="#DFF3A6" strokeWidth="1.2" />
      </svg>
    )
  if (brand === "paypal")
    return (
      <span {...stylex.props(s.lockup)}>
        <HugeiconsIcon icon={PaypalIcon} size={Math.round(18 * u)} strokeWidth={1.7} color={INK} />
        <span {...stylex.props(s.lockWord)}>PayPal</span>
      </span>
    )
  return (
    <span {...stylex.props(s.lockup, s.lockTight)}>
      <HugeiconsIcon icon={brand === "applepay" ? AppleIcon : GoogleIcon} size={Math.round(18 * u)} strokeWidth={1.7} color={INK} />
      <span {...stylex.props(s.lockWord)}>Pay</span>
    </span>
  )
}

const s = stylex.create({
  size: (width: number) => ({ width, "--card-u": `${width / BASE}px` }),
  card: {
    position: "relative",
    isolation: "isolate",
    boxSizing: "border-box",
    display: "grid",
    gridTemplateRows: "auto 1fr auto",
    aspectRatio: "1.586",
    paddingTop: "calc(18 * var(--card-u))",
    paddingBottom: "calc(8 * var(--card-u))",
    paddingInline: "calc(8 * var(--card-u))",
    borderRadius: "calc(24 * var(--card-u))",
    overflow: "hidden",
    backgroundColor: "#DFF3A6",
    color: INK,
    fontFamily: "inherit",
  },
  art: { position: "absolute", inset: 0, zIndex: -1, width: "100%", height: "100%", display: "block" },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between", paddingInline: "calc(12 * var(--card-u))" },
  chip: { width: "calc(36 * var(--card-u))", height: "calc(27 * var(--card-u))", display: "block" },
  wave: { width: "calc(16 * var(--card-u))", height: "calc(20 * var(--card-u))", display: "block" },
  pan: {
    alignSelf: "center",
    paddingInline: "calc(12 * var(--card-u))",
    fontSize: "calc(19 * var(--card-u))",
    fontWeight: 300,
    letterSpacing: "0.04em",
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  // Trunkcall's sage glass, inset as a tray along the bottom of the lime card.
  tray: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "calc(8 * var(--card-u))",
    paddingBlock: "calc(9 * var(--card-u))",
    paddingInline: "calc(12 * var(--card-u))",
    borderRadius: "calc(17 * var(--card-u))",
    backgroundColor: "rgba(231,235,222,.78)",
  },
  exp: { display: "grid", gap: "calc(3 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(9 * var(--card-u))", fontWeight: 500, whiteSpace: "nowrap", color: "#545E47" },
  expValue: { fontSize: "calc(15 * var(--card-u))", fontWeight: 500, letterSpacing: "0.01em", fontVariantNumeric: "tabular-nums" },
  word: { fontSize: "calc(24 * var(--card-u))", fontWeight: 800, fontStyle: "italic", lineHeight: 0.8, letterSpacing: "0", whiteSpace: "nowrap" },
  amex: {
    paddingBlock: "calc(5 * var(--card-u))",
    paddingInline: "calc(10 * var(--card-u))",
    borderRadius: 999,
    backgroundColor: INK,
    color: "#EAF7B4",
    fontSize: "calc(12 * var(--card-u))",
    fontWeight: 700,
    lineHeight: 1,
    letterSpacing: "0.1em",
  },
  mc: { width: "calc(33.9 * var(--card-u))", height: "calc(20.7 * var(--card-u))", display: "block" },
  lockup: { display: "inline-flex", alignItems: "center", gap: "calc(5 * var(--card-u))", lineHeight: 1 },
  lockTight: { gap: "calc(3 * var(--card-u))" },
  lockWord: { fontSize: "calc(17 * var(--card-u))", fontWeight: 600, letterSpacing: "-0.01em", whiteSpace: "nowrap" },
})
