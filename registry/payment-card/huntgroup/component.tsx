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

/** The line-art ring from Huntgroup's meter, hung off the top right corner: hairline rings, a ring of dot ticks, an ink arc and the lime knob. */
const CX = 282
const CY = -8
const at = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180
  return { x: +(CX + r * Math.cos(a)).toFixed(2), y: +(CY + r * Math.sin(a)).toFixed(2) }
}
const TICKS = Array.from({ length: 19 }, (_, i) => ({ ...at(90 + i * 5, 74), on: i < 12 }))
const ARC0 = at(90, 48)
const KNOB = at(148, 48)

/**
 * Huntgroup's near-black band as a card: hairline rings and dot ticks off the top right corner with
 * a white arc ending in the lime knob, a chip drawn in gray line art with the contactless mark beside
 * it, the masked number in light type and the expiry whose tail drops to half size, as on every
 * Huntgroup figure. Every brand mark is drawn in white. Below 100px wide only the last group stays.
 */
export function PaymentCard({ brand = "visa", last4, expires, network, expiresLabel = "Valid thru", width = BASE, label }: PaymentCardProps) {
  const u = width / BASE
  const read = label ?? `${network ?? NAMES[brand]} ending ${last4}, ${expiresLabel.toLowerCase()} ${expires}`
  const cut = expires.indexOf("/")
  const head = cut < 0 ? expires : expires.slice(0, cut)
  const tail = cut < 0 ? "" : expires.slice(cut)
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <svg viewBox="0 0 280 177" preserveAspectRatio="xMidYMid slice" aria-hidden="true" {...stylex.props(s.art)}>
        <g fill="none" stroke="#FFFFFF" strokeOpacity="0.12" strokeWidth="1">
          <circle cx={CX} cy={CY} r="30" />
          <circle cx={CX} cy={CY} r="48" />
          <circle cx={CX} cy={CY} r="62" />
        </g>
        {TICKS.map((t, i) => (
          <circle key={i} cx={t.x} cy={t.y} r="1.5" fill="#FFFFFF" fillOpacity={t.on ? 0.85 : 0.2} />
        ))}
        <path d={`M${ARC0.x} ${ARC0.y}A48 48 0 0 1 ${KNOB.x} ${KNOB.y}`} fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        <circle cx={KNOB.x} cy={KNOB.y} r="5.5" fill="#EDF25C" />
      </svg>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 36 27" {...stylex.props(s.chip)}>
          <rect x="0.6" y="0.6" width="34.8" height="25.8" rx="8" fill="#1B1B1B" stroke="#A6A6A6" strokeWidth="1.2" />
          <path
            d="M0.6 9.5H11.5V17.5H0.6M35.4 9.5H24.5V17.5H35.4M11.5 13.5H24.5M18 0.6V9.5M18 17.5V26.4M11.5 9.5Q18 6.5 24.5 9.5M11.5 17.5Q18 20.5 24.5 17.5"
            fill="none"
            stroke="#A6A6A6"
            strokeWidth="1"
          />
        </svg>
        <svg viewBox="0 0 16 20" {...stylex.props(s.wave)}>
          <path d="M2.5 7Q5 10 2.5 13M6.5 4.5Q10.5 10 6.5 15.5M10.5 2Q16 10 10.5 18" fill="none" stroke="#FFFFFF" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </span>
      <span aria-hidden="true" {...stylex.props(s.pan)}>
        {width >= 100 ? <span {...stylex.props(s.dim)}>•••• •••• •••• </span> : null}
        {last4}
      </span>
      <span aria-hidden="true" {...stylex.props(s.foot)}>
        <span {...stylex.props(s.exp)}>
          <span {...stylex.props(s.expLabel)}>{expiresLabel}</span>
          <span {...stylex.props(s.expValue)}>
            {head}
            <span {...stylex.props(s.tail)}>{tail}</span>
          </span>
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
        <circle cx="24.5" cy="11" r="11" fill="#FFFFFF" fillOpacity="0.55" stroke="#101010" strokeWidth="1.2" />
      </svg>
    )
  if (brand === "paypal")
    return (
      <span {...stylex.props(s.lockup)}>
        <HugeiconsIcon icon={PaypalIcon} size={Math.round(20 * u)} strokeWidth={1.5} color="#FFFFFF" />
        <span {...stylex.props(s.lockWord)}>
          Pay<span {...stylex.props(s.rest)}>Pal</span>
        </span>
      </span>
    )
  return (
    <span {...stylex.props(s.lockup, s.lockTight)}>
      <HugeiconsIcon icon={brand === "applepay" ? AppleIcon : GoogleIcon} size={Math.round(20 * u)} strokeWidth={1.5} color="#FFFFFF" />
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
    borderRadius: "calc(28 * var(--card-u))",
    overflow: "hidden",
    backgroundColor: "#101010",
    color: "#FFFFFF",
    fontFamily: "inherit",
  },
  art: { position: "absolute", inset: 0, zIndex: -1, width: "100%", height: "100%", display: "block" },
  top: { display: "flex", alignItems: "center", gap: "calc(10 * var(--card-u))" },
  chip: { width: "calc(36 * var(--card-u))", height: "calc(27 * var(--card-u))", display: "block" },
  wave: { width: "calc(14 * var(--card-u))", height: "calc(18 * var(--card-u))", display: "block" },
  pan: {
    alignSelf: "center",
    fontSize: "calc(19 * var(--card-u))",
    fontWeight: 300,
    letterSpacing: "0.04em",
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  dim: { color: "#9A9DA2" },
  foot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "calc(8 * var(--card-u))" },
  exp: { display: "grid", gap: "calc(4 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(9 * var(--card-u))", fontWeight: 600, whiteSpace: "nowrap", color: "#9A9DA2" },
  expValue: { fontSize: "calc(20 * var(--card-u))", fontWeight: 300, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" },
  tail: { fontSize: "0.6em", color: "#9A9DA2", letterSpacing: "0" },
  word: { fontSize: "calc(26 * var(--card-u))", fontWeight: 400, lineHeight: 0.8, letterSpacing: "-0.02em", whiteSpace: "nowrap" },
  amex: {
    paddingBlock: "calc(5 * var(--card-u))",
    paddingInline: "calc(10 * var(--card-u))",
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    color: "#151515",
    fontSize: "calc(12 * var(--card-u))",
    fontWeight: 600,
    lineHeight: 1,
    letterSpacing: "0.1em",
  },
  mc: { width: "calc(36 * var(--card-u))", height: "calc(22 * var(--card-u))", display: "block" },
  lockup: { display: "inline-flex", alignItems: "center", gap: "calc(5 * var(--card-u))", lineHeight: 1 },
  lockTight: { gap: "calc(3 * var(--card-u))" },
  lockWord: { fontSize: "calc(19 * var(--card-u))", fontWeight: 400, letterSpacing: "-0.02em", whiteSpace: "nowrap" },
  rest: { color: "#9A9DA2" },
})
