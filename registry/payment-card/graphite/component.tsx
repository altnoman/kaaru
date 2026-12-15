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

/** Graphite's heatmap as a corner pattern: 7 columns by 3 rows, levels 0 (empty) to 4 (darkest blue). */
const CELLS = [0, 0, 1, 1, 2, 3, 4, 0, 1, 1, 2, 3, 2, 3, 0, 0, 1, 2, 1, 2, 2]

/**
 * A white card on one gray hairline with Graphite's rounded heatmap cells in four blues in the
 * corner: a soft gray chip, the contactless mark beside it, the masked number in a firm figure, a
 * gray expiry label and the brand mark in ink. Below 100px wide only the last group of dots stays.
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
      <span aria-hidden="true" {...stylex.props(s.cells)}>
        {CELLS.map((level, i) => (
          <span key={i} {...stylex.props(s.cell, LEVELS[level])} />
        ))}
      </span>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 40 30" {...stylex.props(s.chip)}>
          <rect x="0" y="0" width="40" height="30" rx="7" fill="#E8E8EB" />
          <path
            d="M0 10.5H13V19.5H0M40 10.5H27V19.5H40M13 15H27M20 0V10.5M20 19.5V30M13 10.5Q20 7.5 27 10.5M13 19.5Q20 22.5 27 19.5"
            fill="none"
            stroke="#C9C9CF"
            strokeWidth="1"
          />
        </svg>
        <svg viewBox="0 0 20 24" {...stylex.props(s.wave)}>
          <path d="M3 8Q6 12 3 16M8 5Q13 12 8 19M13 2Q20 12 13 22" fill="none" stroke="#7A7A82" strokeWidth="1.4" strokeLinecap="round" />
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
      <HugeiconsIcon icon={icon} size={Math.max(8, 18 * u)} strokeWidth={1.6} color="currentColor" />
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
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E3E3E6",
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  cells: {
    position: "absolute",
    top: "calc(18 * var(--card-u))",
    right: "calc(20 * var(--card-u))",
    display: "grid",
    gridTemplateColumns: "repeat(7, calc(11 * var(--card-u)))",
    gap: "calc(3 * var(--card-u))",
  },
  cell: { width: "calc(11 * var(--card-u))", height: "calc(11 * var(--card-u))", borderRadius: "calc(3 * var(--card-u))" },
  l0: { backgroundColor: "#F7F7F8" },
  l1: { backgroundColor: "#EAF5FD" },
  l2: { backgroundColor: "#CDE8FB" },
  l3: { backgroundColor: "#7CC3F2" },
  l4: { backgroundColor: "#1A8FDB" },
  top: { position: "relative", display: "flex", alignItems: "center", gap: "calc(10 * var(--card-u))" },
  chip: { width: "calc(38 * var(--card-u))", height: "calc(28.5 * var(--card-u))", display: "block" },
  wave: { width: "calc(13 * var(--card-u))", height: "calc(16 * var(--card-u))", display: "block" },
  pan: {
    position: "relative",
    alignSelf: "center",
    fontSize: "calc(19 * var(--card-u))",
    fontWeight: 500,
    letterSpacing: "0.03em",
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  mask: { color: "#7A7A82" },
  foot: { position: "relative", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "calc(8 * var(--card-u))" },
  exp: { display: "grid", gap: "calc(3 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(10.5 * var(--card-u))", color: "#7A7A82", whiteSpace: "nowrap" },
  expValue: { fontSize: "calc(14 * var(--card-u))", fontWeight: 600, fontVariantNumeric: "tabular-nums" },
  visa: { fontSize: "calc(22 * var(--card-u))", fontStyle: "italic", fontWeight: 800, letterSpacing: "0.01em", lineHeight: 1 },
  amex: {
    paddingBlock: "calc(4 * var(--card-u))",
    paddingInline: "calc(7 * var(--card-u))",
    borderRadius: "calc(6 * var(--card-u))",
    backgroundColor: "#E8E8EB",
    fontSize: "calc(11 * var(--card-u))",
    fontWeight: 700,
    letterSpacing: "0.1em",
    lineHeight: 1,
  },
  mc: { width: "calc(36 * var(--card-u))", height: "calc(22.7 * var(--card-u))", display: "block" },
  lockup: { display: "inline-flex", alignItems: "center", gap: "calc(4 * var(--card-u))", lineHeight: 1 },
  word: { fontSize: "calc(15 * var(--card-u))", fontWeight: 650, letterSpacing: "-0.01em", lineHeight: 1, whiteSpace: "nowrap" },
})

const LEVELS = [s.l0, s.l1, s.l2, s.l3, s.l4]
