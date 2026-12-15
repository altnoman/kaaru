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

/** Wallboard's dot-matrix trend in the corner: lit dots per column, out of 4 rows. */
const COLUMNS = [1, 2, 1, 2, 3, 2, 3, 3, 4, 3, 4]
const ROWS = 4
const DOT = 5
const GAP = 3
const MW = COLUMNS.length * (DOT + GAP) - GAP
const MH = ROWS * (DOT + GAP) - GAP

/**
 * Wallboard's borderless white card with 22px corners: an orange dot-matrix trend in the corner
 * over pale gray unlit dots, the orange rounded square as the chip, an ink contactless mark, the
 * number in light figures and the brand mark in ink. Below 100px wide only the last group of dots stays.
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
      <svg viewBox={`0 0 ${MW} ${MH}`} aria-hidden="true" {...stylex.props(s.matrix)}>
        {COLUMNS.map((lit, i) =>
          Array.from({ length: ROWS }, (_, j) => (
            <circle
              key={`${i}-${j}`}
              cx={i * (DOT + GAP) + DOT / 2}
              cy={MH - j * (DOT + GAP) - DOT / 2}
              r={DOT / 2}
              fill={j < lit ? "#FF6A00" : "#F2F2F3"}
            />
          )),
        )}
      </svg>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 40 30" {...stylex.props(s.chip)}>
          <rect x="0" y="0" width="40" height="30" rx="8" fill="#FF6A00" />
          <path
            d="M0 10.5H13V19.5H0M40 10.5H27V19.5H40M13 15H27M20 0V10.5M20 19.5V30M13 10.5Q20 7.5 27 10.5M13 19.5Q20 22.5 27 19.5"
            fill="none"
            stroke="rgba(255,255,255,.7)"
            strokeWidth="1"
          />
        </svg>
        <svg viewBox="0 0 20 24" {...stylex.props(s.wave)}>
          <path d="M3 8Q6 12 3 16M8 5Q13 12 8 19M13 2Q20 12 13 22" fill="none" stroke="#1B1A1D" strokeWidth="1.4" strokeLinecap="round" />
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
    paddingBlock: "calc(20 * var(--card-u))",
    paddingInline: "calc(22 * var(--card-u))",
    borderRadius: "calc(22 * var(--card-u))",
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    color: "#1B1A1D",
    fontFamily: "inherit",
  },
  matrix: {
    position: "absolute",
    top: "calc(20 * var(--card-u))",
    right: "calc(22 * var(--card-u))",
    width: "calc(85 * var(--card-u))",
    height: "calc(29 * var(--card-u))",
    display: "block",
  },
  top: { position: "relative", display: "flex", alignItems: "center", gap: "calc(10 * var(--card-u))" },
  chip: { width: "calc(36 * var(--card-u))", height: "calc(27 * var(--card-u))", display: "block" },
  wave: { width: "calc(13 * var(--card-u))", height: "calc(16 * var(--card-u))", display: "block" },
  pan: {
    position: "relative",
    alignSelf: "center",
    fontSize: "calc(21 * var(--card-u))",
    fontWeight: 300,
    letterSpacing: "0.01em",
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  mask: { color: "#A3A3A8" },
  foot: { position: "relative", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "calc(8 * var(--card-u))" },
  exp: { display: "grid", gap: "calc(3 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(10.5 * var(--card-u))", color: "#6B6B70", whiteSpace: "nowrap" },
  expValue: { fontSize: "calc(15 * var(--card-u))", fontWeight: 400, fontVariantNumeric: "tabular-nums" },
  visa: { fontSize: "calc(22 * var(--card-u))", fontStyle: "italic", fontWeight: 800, letterSpacing: "0.01em", lineHeight: 1 },
  amex: {
    paddingBlock: "calc(4 * var(--card-u))",
    paddingInline: "calc(9 * var(--card-u))",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E4E4E6",
    borderRadius: 999,
    fontSize: "calc(11 * var(--card-u))",
    fontWeight: 600,
    letterSpacing: "0.1em",
    lineHeight: 1,
  },
  mc: { width: "calc(36 * var(--card-u))", height: "calc(22.7 * var(--card-u))", display: "block" },
  lockup: { display: "inline-flex", alignItems: "center", gap: "calc(4 * var(--card-u))", lineHeight: 1 },
  word: { fontSize: "calc(15 * var(--card-u))", fontWeight: 500, letterSpacing: "-0.01em", lineHeight: 1, whiteSpace: "nowrap" },
})
