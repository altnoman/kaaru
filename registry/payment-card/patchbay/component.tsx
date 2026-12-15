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

/**
 * Patchbay's deep violet tile as a card: an orchid glow in the lower corner, overlapping hairline
 * spheres with faint meridians and a hot-pink and a white dot where they meet, a hairline glass chip,
 * the masked number and the brand in the look's huge thin type. Every brand mark is drawn in white.
 * Below 100px wide only the last group of dots stays.
 */
export function PaymentCard({ brand = "visa", last4, expires, network, expiresLabel = "Valid thru", width = BASE, label }: PaymentCardProps) {
  const u = width / BASE
  const read = label ?? `${network ?? NAMES[brand]} ending ${last4}, ${expiresLabel.toLowerCase()} ${expires}`
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <svg viewBox="0 0 280 177" preserveAspectRatio="xMidYMid slice" aria-hidden="true" {...stylex.props(s.art)}>
        <g fill="none" stroke="#FFFFFF" strokeWidth="0.8">
          <circle cx="244" cy="14" r="50" strokeOpacity="0.32" />
          <ellipse cx="244" cy="14" rx="20" ry="50" strokeOpacity="0.14" />
          <ellipse cx="244" cy="14" rx="50" ry="17" strokeOpacity="0.14" />
          <circle cx="200" cy="44" r="30" strokeOpacity="0.32" />
          <ellipse cx="200" cy="44" rx="11" ry="30" strokeOpacity="0.14" />
          <ellipse cx="200" cy="44" rx="30" ry="10" strokeOpacity="0.14" />
        </g>
        <circle cx="194" cy="14.6" r="2.6" fill="#F24C92" />
        <circle cx="225.2" cy="60.3" r="2.6" fill="#FFFFFF" />
      </svg>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 36 27" {...stylex.props(s.chip)}>
          <rect x="0.5" y="0.5" width="35" height="26" rx="7" fill="#FFFFFF" fillOpacity="0.16" stroke="#FFFFFF" strokeOpacity="0.85" />
          <path
            d="M0.5 9.5H11.5V17.5H0.5M35.5 9.5H24.5V17.5H35.5M11.5 13.5H24.5M18 0.5V9.5M18 17.5V26.5M11.5 9.5Q18 6.5 24.5 9.5M11.5 17.5Q18 20.5 24.5 17.5"
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity="0.85"
            strokeWidth="0.8"
          />
        </svg>
        <svg viewBox="0 0 16 20" {...stylex.props(s.wave)}>
          <path d="M2.5 7Q5 10 2.5 13M6.5 4.5Q10.5 10 6.5 15.5M10.5 2Q16 10 10.5 18" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" />
        </svg>
      </span>
      <span aria-hidden="true" {...stylex.props(s.pan)}>
        {width >= 100 ? <span>•••• •••• •••• </span> : null}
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
  if (brand === "visa") return <span {...stylex.props(s.word)}>VISA</span>
  if (brand === "amex") return <span {...stylex.props(s.amex)}>AMEX</span>
  if (brand === "mastercard")
    return (
      <svg viewBox="0 0 36 22" {...stylex.props(s.mc)}>
        <circle cx="11" cy="11" r="11" fill="#FFFFFF" />
        <circle cx="24.5" cy="11" r="11" fill="#FFFFFF" fillOpacity="0.55" stroke="#8A47B3" strokeWidth="1.2" />
      </svg>
    )
  if (brand === "paypal")
    return (
      <span {...stylex.props(s.lockup)}>
        <HugeiconsIcon icon={PaypalIcon} size={Math.round(20 * u)} strokeWidth={1.3} color="#FFFFFF" />
        <span {...stylex.props(s.lockWord)}>PayPal</span>
      </span>
    )
  return (
    <span {...stylex.props(s.lockup, s.lockTight)}>
      <HugeiconsIcon icon={brand === "applepay" ? AppleIcon : GoogleIcon} size={Math.round(20 * u)} strokeWidth={1.3} color="#FFFFFF" />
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
    paddingBlock: "calc(20 * var(--card-u))",
    paddingInline: "calc(22 * var(--card-u))",
    borderRadius: "calc(22 * var(--card-u))",
    overflow: "hidden",
    // Patchbay's live tile: deep violet with an orchid glow rising from the lower right corner.
    backgroundColor: "#8A47B3",
    backgroundImage: "radial-gradient(110% 80% at 100% 100%, #D283E3 0%, rgba(195,130,218,.5) 40%, rgba(138,71,179,0) 72%)",
    color: "#FFFFFF",
    fontFamily: "inherit",
  },
  art: { position: "absolute", inset: 0, zIndex: -1, width: "100%", height: "100%", display: "block" },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { width: "calc(36 * var(--card-u))", height: "calc(27 * var(--card-u))", display: "block" },
  wave: { width: "calc(16 * var(--card-u))", height: "calc(20 * var(--card-u))", display: "block" },
  pan: {
    alignSelf: "center",
    fontSize: "calc(19 * var(--card-u))",
    fontWeight: 300,
    letterSpacing: "0.06em",
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  foot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "calc(8 * var(--card-u))" },
  exp: { display: "grid", gap: "calc(3 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(9 * var(--card-u))", whiteSpace: "nowrap", color: "rgba(255,255,255,.72)" },
  expValue: { fontSize: "calc(15 * var(--card-u))", fontWeight: 300, letterSpacing: "0.02em", fontVariantNumeric: "tabular-nums" },
  word: { fontSize: "calc(28 * var(--card-u))", fontWeight: 300, lineHeight: 0.8, letterSpacing: "-0.02em", whiteSpace: "nowrap" },
  amex: {
    paddingBlock: "calc(4 * var(--card-u))",
    paddingInline: "calc(10 * var(--card-u))",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.85)",
    borderRadius: 999,
    fontSize: "calc(12 * var(--card-u))",
    fontWeight: 500,
    lineHeight: 1,
    letterSpacing: "0.12em",
  },
  mc: { width: "calc(36 * var(--card-u))", height: "calc(22 * var(--card-u))", display: "block" },
  lockup: { display: "inline-flex", alignItems: "center", gap: "calc(5 * var(--card-u))", lineHeight: 1 },
  lockTight: { gap: "calc(3 * var(--card-u))" },
  lockWord: { fontSize: "calc(19 * var(--card-u))", fontWeight: 400, letterSpacing: "-0.01em", whiteSpace: "nowrap" },
})
