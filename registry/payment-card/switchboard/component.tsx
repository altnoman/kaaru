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

/** Switchboard's green hairline trace, run along the bottom edge of the card. */
const TRACE = "M0 172L22 170L44 171.5L66 167L88 169L110 165L132 167.5L154 163L176 165.5L198 161L220 163.5L242 159.5L266 158"

/**
 * Switchboard's tinted dark glass as card stock: a faint diagonal sheen, a hairline edge and the
 * console's green trace along the bottom, its last point lit. A smoke-glass chip, the contactless
 * mark, the number in thin figures, a muted expiry label and the brand mark in off-white. Below
 * 100px wide only the last group of dots stays.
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
      <svg viewBox="0 0 280 176.5" preserveAspectRatio="none" aria-hidden="true" {...stylex.props(s.art)}>
        <path d={`${TRACE}L280 158L280 176.5L0 176.5Z`} fill="rgba(79,191,143,.1)" />
        <path d={TRACE} fill="none" stroke="#4FBF8F" strokeWidth="1.2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 40 30" {...stylex.props(s.chip)}>
          <rect x="0.5" y="0.5" width="39" height="29" rx="8" fill="#2A2C2E" stroke="rgba(255,255,255,.14)" />
          <path
            d="M0.5 10.5H13V19.5H0.5M39.5 10.5H27V19.5H39.5M13 15H27M20 0.5V10.5M20 19.5V29.5M13 10.5Q20 7.5 27 10.5M13 19.5Q20 22.5 27 19.5"
            fill="none"
            stroke="#99A8A3"
            strokeWidth="0.9"
          />
        </svg>
        <span {...stylex.props(s.disc)}>
          <svg viewBox="0 0 20 24" {...stylex.props(s.wave)}>
            <path d="M3 8Q6 12 3 16M8 5Q13 12 8 19M13 2Q20 12 13 22" fill="none" stroke="#F2F4F3" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        </span>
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
      <span aria-hidden="true" {...stylex.props(s.now)} />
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
      <HugeiconsIcon icon={icon} size={Math.max(8, 18 * u)} strokeWidth={1.4} color="currentColor" />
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
    paddingTop: "calc(18 * var(--card-u))",
    paddingBottom: "calc(28 * var(--card-u))",
    paddingInline: "calc(20 * var(--card-u))",
    borderRadius: "calc(20 * var(--card-u))",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.08)",
    overflow: "hidden",
    backgroundColor: "#1B2224",
    backgroundImage: "linear-gradient(165deg, rgba(255,255,255,.07), rgba(255,255,255,0) 55%)",
    color: "#F2F4F3",
    fontFamily: "inherit",
  },
  art: { position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" },
  now: {
    position: "absolute",
    right: "calc(10.5 * var(--card-u))",
    top: "calc(154.5 * var(--card-u))",
    width: "calc(7 * var(--card-u))",
    height: "calc(7 * var(--card-u))",
    borderRadius: 999,
    backgroundColor: "#3DDC68",
  },
  top: { position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { width: "calc(38 * var(--card-u))", height: "calc(28.5 * var(--card-u))", display: "block" },
  disc: {
    display: "grid",
    placeItems: "center",
    width: "calc(30 * var(--card-u))",
    height: "calc(30 * var(--card-u))",
    borderRadius: 999,
    backgroundColor: "#2A2C2E",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.08)",
  },
  wave: { width: "calc(12 * var(--card-u))", height: "calc(15 * var(--card-u))", display: "block" },
  pan: {
    position: "relative",
    alignSelf: "center",
    fontSize: "calc(20 * var(--card-u))",
    fontWeight: 300,
    letterSpacing: "0.02em",
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  mask: { color: "#99A8A3" },
  foot: { position: "relative", display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "calc(8 * var(--card-u))" },
  exp: { display: "grid", gap: "calc(3 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(10 * var(--card-u))", color: "#99A8A3", whiteSpace: "nowrap" },
  expValue: { fontSize: "calc(14 * var(--card-u))", fontWeight: 400, fontVariantNumeric: "tabular-nums" },
  visa: { fontSize: "calc(21 * var(--card-u))", fontStyle: "italic", fontWeight: 700, letterSpacing: "0.02em", lineHeight: 1 },
  amex: {
    paddingBlock: "calc(4 * var(--card-u))",
    paddingInline: "calc(9 * var(--card-u))",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.22)",
    borderRadius: 999,
    backgroundColor: "#2A2C2E",
    fontSize: "calc(10.5 * var(--card-u))",
    fontWeight: 500,
    letterSpacing: "0.12em",
    lineHeight: 1,
  },
  mc: { width: "calc(36 * var(--card-u))", height: "calc(22.7 * var(--card-u))", display: "block" },
  lockup: { display: "inline-flex", alignItems: "center", gap: "calc(4 * var(--card-u))", lineHeight: 1 },
  word: { fontSize: "calc(15 * var(--card-u))", fontWeight: 400, letterSpacing: "-0.005em", lineHeight: 1, whiteSpace: "nowrap" },
})
