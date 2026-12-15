import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { AppleIcon, GoogleIcon, PaypalIcon } from "@hugeicons/core-free-icons"

import type { PaymentCardBrand, PaymentCardProps } from "../_contract"

/** The card's own drawing is 280px wide; every size below is that drawing's px, scaled by the width. */
const BASE = 280
const DASHES = 24

const NAMES: Record<PaymentCardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  applepay: "Apple Pay",
  googlepay: "Google Pay",
  paypal: "PayPal",
}

/**
 * Offhook's one dark card as a payment card: near-black ink stock with big corners, a warm graphite
 * chip, the contactless mark with the small off-hook red lamp on its shoulder, the masked number in
 * light type, and Offhook's row of 24 pill dashes with the last four lit, like the last four digits.
 * Every brand mark is drawn in white. Below 100px wide only the last group of dots stays.
 */
export function PaymentCard({ brand = "visa", last4, expires, network, expiresLabel = "Valid thru", width = BASE, label }: PaymentCardProps) {
  const u = width / BASE
  const read = label ?? `${network ?? NAMES[brand]} ending ${last4}, ${expiresLabel.toLowerCase()} ${expires}`
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 36 27" {...stylex.props(s.chip)}>
          <rect x="0" y="0" width="36" height="27" rx="8" fill="#2E2D2A" />
          <path
            d="M0 9.5H11.5V17.5H0M36 9.5H24.5V17.5H36M11.5 13.5H24.5M18 0V9.5M18 17.5V27M11.5 9.5Q18 6.5 24.5 9.5M11.5 17.5Q18 20.5 24.5 17.5"
            fill="none"
            stroke="#5F5D57"
            strokeWidth="1"
          />
        </svg>
        <span {...stylex.props(s.contact)}>
          <svg viewBox="0 0 16 20" {...stylex.props(s.wave)}>
            <path d="M2.5 7Q5 10 2.5 13M6.5 4.5Q10.5 10 6.5 15.5M10.5 2Q16 10 10.5 18" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span {...stylex.props(s.lamp)} />
        </span>
      </span>
      <span aria-hidden="true" {...stylex.props(s.pan)}>
        {width >= 100 ? <span>•••• •••• •••• </span> : null}
        {last4}
      </span>
      <span aria-hidden="true" {...stylex.props(s.dashes)}>
        {Array.from({ length: DASHES }, (_, i) => (
          <span key={i} {...stylex.props(s.dash, i >= DASHES - 4 && s.dashOn)} />
        ))}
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
  if (brand === "visa") return <span {...stylex.props(s.word)}>VISA</span>
  if (brand === "amex") return <span {...stylex.props(s.amex)}>AMEX</span>
  if (brand === "mastercard")
    return (
      <svg viewBox="0 0 36 22" {...stylex.props(s.mc)}>
        <circle cx="11" cy="11" r="11" fill="#FFFFFF" />
        <circle cx="24.5" cy="11" r="11" fill="#FFFFFF" fillOpacity="0.55" stroke="#141312" strokeWidth="1.2" />
      </svg>
    )
  if (brand === "paypal")
    return (
      <span {...stylex.props(s.lockup)}>
        <HugeiconsIcon icon={PaypalIcon} size={Math.round(20 * u)} strokeWidth={1.6} color="#FFFFFF" />
        <span {...stylex.props(s.lockWord)}>PayPal</span>
      </span>
    )
  return (
    <span {...stylex.props(s.lockup, s.lockTight)}>
      <HugeiconsIcon icon={brand === "applepay" ? AppleIcon : GoogleIcon} size={Math.round(20 * u)} strokeWidth={1.6} color="#FFFFFF" />
      <span {...stylex.props(s.lockWord)}>Pay</span>
    </span>
  )
}

const s = stylex.create({
  size: (width: number) => ({ width, "--card-u": `${width / BASE}px` }),
  card: {
    position: "relative",
    boxSizing: "border-box",
    display: "grid",
    gridTemplateRows: "auto 1fr auto auto",
    rowGap: "calc(12 * var(--card-u))",
    aspectRatio: "1.586",
    paddingBlock: "calc(20 * var(--card-u))",
    paddingInline: "calc(22 * var(--card-u))",
    borderRadius: "calc(26 * var(--card-u))",
    overflow: "hidden",
    backgroundColor: "#141312",
    color: "#FFFFFF",
    fontFamily: "inherit",
  },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { width: "calc(36 * var(--card-u))", height: "calc(27 * var(--card-u))", display: "block" },
  contact: { position: "relative", display: "block" },
  wave: { width: "calc(16 * var(--card-u))", height: "calc(20 * var(--card-u))", display: "block" },
  lamp: {
    position: "absolute",
    top: "calc(-2 * var(--card-u))",
    right: "calc(-5 * var(--card-u))",
    width: "calc(5 * var(--card-u))",
    height: "calc(5 * var(--card-u))",
    borderRadius: 999,
    backgroundColor: "#FF6247",
  },
  pan: {
    alignSelf: "end",
    fontSize: "calc(19 * var(--card-u))",
    fontWeight: 300,
    letterSpacing: "0.05em",
    lineHeight: 1,
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  dashes: { display: "flex", gap: "calc(3 * var(--card-u))" },
  dash: { flexGrow: 1, flexBasis: 0, height: "calc(4 * var(--card-u))", borderRadius: 999, backgroundColor: "#2E2D2A" },
  dashOn: { backgroundColor: "#FFFFFF" },
  foot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "calc(8 * var(--card-u))" },
  exp: { display: "grid", gap: "calc(3 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(9 * var(--card-u))", whiteSpace: "nowrap", color: "#A3A09A" },
  expValue: { fontSize: "calc(15 * var(--card-u))", fontWeight: 500, letterSpacing: "0.02em", fontVariantNumeric: "tabular-nums" },
  word: { fontSize: "calc(26 * var(--card-u))", fontWeight: 300, lineHeight: 0.8, letterSpacing: "0.01em", whiteSpace: "nowrap" },
  amex: {
    paddingBlock: "calc(5 * var(--card-u))",
    paddingInline: "calc(10 * var(--card-u))",
    borderRadius: 999,
    backgroundColor: "#2E2D2A",
    fontSize: "calc(12 * var(--card-u))",
    fontWeight: 600,
    lineHeight: 1,
    letterSpacing: "0.12em",
  },
  mc: { width: "calc(36 * var(--card-u))", height: "calc(22 * var(--card-u))", display: "block" },
  lockup: { display: "inline-flex", alignItems: "center", gap: "calc(5 * var(--card-u))", lineHeight: 1 },
  lockTight: { gap: "calc(3 * var(--card-u))" },
  lockWord: { fontSize: "calc(19 * var(--card-u))", fontWeight: 500, letterSpacing: "-0.01em", whiteSpace: "nowrap" },
})
