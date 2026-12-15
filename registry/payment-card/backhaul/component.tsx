import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { AppleIcon, GoogleIcon, PaypalIcon } from "@hugeicons/core-free-icons"

import type { PaymentCardBrand, PaymentCardProps } from "../_contract"

/** The card's own drawing is 280px wide; every size below is that drawing's px, scaled by the width. */
const BASE = 280

const NAMES: Record<PaymentCardBrand, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  amex: "American Express",
  applepay: "Apple Pay",
  googlepay: "Google Pay",
  paypal: "PayPal",
}

/** Bar heights of the barcode spark, as a share of its height; the last one is drawn blue. */
const SPARK = [0.42, 0.58, 0.36, 0.7, 0.52, 0.8, 0.62, 0.9, 0.74, 1]

/**
 * A white card with Backhaul's 1px hairline and round corners: a hairline chip whose contacts are
 * a barcode, a barcode spark ending in blue beside the contactless mark, the number in light
 * figures, a tiny uppercase expiry label and the brand mark in ink. Below 100px wide only the
 * last group of dots stays.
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
  const read = label ?? `${network ?? NAMES[brand]} ending ${last4}, ${expiresLabel.toLowerCase()} ${expires}`
  const u = width / BASE
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 40 30" {...stylex.props(s.chip)}>
          <rect x="0.5" y="0.5" width="39" height="29" rx="7" fill="#F5F5F7" stroke="#E6E6EA" />
          {[7, 10.5, 14, 17.5, 21, 24.5, 28, 31.5].map((x, i) => (
            <rect key={x} x={x} y={i % 3 === 0 ? 8 : 10} width="1.8" height={i % 3 === 0 ? 14 : 10} rx="0.9" fill={i === 7 ? "#1754EA" : "#B9B9C0"} />
          ))}
        </svg>
        <span {...stylex.props(s.signal)}>
          <span {...stylex.props(s.spark)}>
            {SPARK.map((h, i) => (
              <span key={i} {...stylex.props(s.bar, i === SPARK.length - 1 && s.barNow)} style={{ height: `${h * 100}%` }} />
            ))}
          </span>
          <svg viewBox="0 0 20 24" {...stylex.props(s.wave)}>
            <path d="M3 8Q6.5 12 3 16M8 5Q13 12 8 19M13 2Q19.5 12 13 22" fill="none" stroke="#0C0C0E" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </span>
      </span>
      <span aria-hidden="true" {...stylex.props(s.pan)}>
        {width >= 100 ? <span {...stylex.props(s.dots)}>•••• •••• </span> : null}
        <span {...stylex.props(s.dots)}>•••• </span>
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

/** The brand mark in Backhaul's ink: wordmarks in Geist, two overlapping circles for Mastercard, Hugeicons for the rest. */
function Mark({ brand, network, u }: { brand: PaymentCardBrand; network?: string; u: number }) {
  if (network) return <span {...stylex.props(s.word)}>{network}</span>
  if (brand === "visa") return <span {...stylex.props(s.word, s.visa)}>VISA</span>
  if (brand === "amex") return <span {...stylex.props(s.amex)}>AMEX</span>
  if (brand === "mastercard")
    return (
      <svg viewBox="0 0 32 20" {...stylex.props(s.mc)}>
        <circle cx="10" cy="10" r="10" fill="#0C0C0E" />
        <circle cx="22" cy="10" r="10" fill="#0C0C0E" fillOpacity="0.55" />
      </svg>
    )
  const icon = brand === "paypal" ? PaypalIcon : brand === "applepay" ? AppleIcon : GoogleIcon
  return (
    <span {...stylex.props(s.lockup)}>
      <HugeiconsIcon icon={icon} size={Math.round(18 * u)} strokeWidth={1.6} />
      <span>{brand === "paypal" ? "PayPal" : "Pay"}</span>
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
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E6E6EA",
    borderRadius: "calc(22 * var(--card-u))",
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    color: "#0C0C0E",
    fontFamily: "inherit",
  },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { width: "calc(38 * var(--card-u))", height: "calc(28.5 * var(--card-u))", display: "block" },
  signal: { display: "inline-flex", alignItems: "center", gap: "calc(10 * var(--card-u))" },
  spark: { display: "flex", alignItems: "flex-end", gap: "calc(2 * var(--card-u))", height: "calc(18 * var(--card-u))" },
  bar: { width: "calc(2.5 * var(--card-u))", borderRadius: 999, backgroundColor: "#E4E4E8" },
  barNow: { backgroundColor: "#1754EA" },
  wave: { width: "calc(15 * var(--card-u))", height: "calc(18 * var(--card-u))", display: "block" },
  pan: {
    alignSelf: "center",
    fontSize: "calc(21 * var(--card-u))",
    fontWeight: 300,
    letterSpacing: "0.02em",
    lineHeight: 1,
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  dots: { color: "#9A9AA2", letterSpacing: "0.06em" },
  foot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "calc(8 * var(--card-u))" },
  exp: { display: "grid", gap: "calc(4 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(9 * var(--card-u))", fontWeight: 500, letterSpacing: "0.07em", textTransform: "uppercase", color: "#66666C", whiteSpace: "nowrap" },
  expValue: { fontSize: "calc(14 * var(--card-u))", fontWeight: 400, fontVariantNumeric: "tabular-nums" },
  word: { fontSize: "calc(16 * var(--card-u))", fontWeight: 600, letterSpacing: "0.02em", lineHeight: 1, whiteSpace: "nowrap" },
  visa: { fontSize: "calc(21 * var(--card-u))", fontWeight: 800, fontStyle: "italic", letterSpacing: "-0.02em" },
  amex: {
    paddingBlock: "calc(4 * var(--card-u))",
    paddingInline: "calc(7 * var(--card-u))",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#0C0C0E",
    borderRadius: "calc(6 * var(--card-u))",
    fontSize: "calc(10.5 * var(--card-u))",
    fontWeight: 600,
    letterSpacing: "0.1em",
    lineHeight: 1,
  },
  mc: { display: "block", width: "calc(32 * var(--card-u))", height: "calc(20 * var(--card-u))" },
  lockup: {
    display: "inline-flex",
    alignItems: "center",
    gap: "calc(4 * var(--card-u))",
    fontSize: "calc(15 * var(--card-u))",
    fontWeight: 500,
    letterSpacing: "-0.01em",
    lineHeight: 1,
  },
})
