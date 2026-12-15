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

/** Heights of Pickup's floating dashes, as a share of the guide; the last one is orange. */
const DASHES = [0.3, 0.46, 0.38, 0.62, 0.54, 0.78, 0.7]

/**
 * Pickup's sunset wash under a white frost, as a card: a frosted chip, the contactless mark in
 * ink, floating amber dashes on hairline guides with the latest in orange, the number in big
 * light figures and the brand mark in ink. Below 100px wide only the last group of dots stays.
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
      <span aria-hidden="true" {...stylex.props(s.dashes)}>
        {DASHES.map((h, i) => (
          <span key={i} {...stylex.props(s.guide)}>
            <span {...stylex.props(s.dash, i === DASHES.length - 1 && s.dashNow)} style={{ bottom: `${h * 100}%` }} />
          </span>
        ))}
      </span>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 40 30" {...stylex.props(s.chip)}>
          <rect x="0.5" y="0.5" width="39" height="29" rx="8" fill="rgba(255,255,255,.55)" stroke="rgba(255,255,255,.95)" />
          <path d="M0.5 10.5H13V19.5H0.5M39.5 10.5H27V19.5H39.5M13 15H27M20 0.5V10.5M20 19.5V29.5M13 10.5Q20 7.5 27 10.5M13 19.5Q20 22.5 27 19.5" fill="none" stroke="rgba(31,32,29,.35)" strokeWidth="0.9" />
        </svg>
        <svg viewBox="0 0 20 24" {...stylex.props(s.wave)}>
          <path d="M3 8Q6.5 12 3 16M8 5Q13 12 8 19M13 2Q19.5 12 13 22" fill="none" stroke="#1F201D" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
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

/** The brand mark in Pickup's ink: wordmarks in Outfit, two overlapping circles for Mastercard, Hugeicons for the rest. */
function Mark({ brand, network, u }: { brand: PaymentCardBrand; network?: string; u: number }) {
  if (network) return <span {...stylex.props(s.word)}>{network}</span>
  if (brand === "visa") return <span {...stylex.props(s.word, s.visa)}>VISA</span>
  if (brand === "amex") return <span {...stylex.props(s.amex)}>AMEX</span>
  if (brand === "mastercard")
    return (
      <svg viewBox="0 0 32 20" {...stylex.props(s.mc)}>
        <circle cx="10" cy="10" r="10" fill="#1F201D" />
        <circle cx="22" cy="10" r="10" fill="#1F201D" fillOpacity="0.55" />
      </svg>
    )
  const icon = brand === "paypal" ? PaypalIcon : brand === "applepay" ? AppleIcon : GoogleIcon
  return (
    <span {...stylex.props(s.lockup)}>
      <HugeiconsIcon icon={icon} size={Math.round(18 * u)} strokeWidth={1.5} />
      <span>{brand === "paypal" ? "PayPal" : "Pay"}</span>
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
    paddingBlock: "calc(18 * var(--card-u))",
    paddingInline: "calc(20 * var(--card-u))",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.75)",
    borderRadius: "calc(20 * var(--card-u))",
    overflow: "hidden",
    backgroundColor: "#F8F4EC",
    // A white frost over a blurred warm wash, as on Pickup's tiles, stronger top left where the chip sits.
    backgroundImage:
      "radial-gradient(120% 70% at 0% 0%, rgba(255,255,255,.5) 0%, rgba(255,255,255,0) 60%), linear-gradient(180deg, rgba(255,255,255,.34) 0%, rgba(255,255,255,.08) 50%, rgba(255,255,255,.22) 100%), radial-gradient(90% 110% at 12% 100%, rgba(255,122,40,.72) 0%, rgba(255,122,40,0) 70%), radial-gradient(80% 90% at 95% 5%, rgba(246,191,23,.62) 0%, rgba(246,191,23,0) 70%), linear-gradient(160deg, #FBEBD6 0%, #F6CFA6 100%)",
    color: "#1F201D",
    fontFamily: "inherit",
  },
  dashes: {
    position: "absolute",
    zIndex: -1,
    top: "calc(16 * var(--card-u))",
    bottom: "calc(104 * var(--card-u))",
    right: "calc(56 * var(--card-u))",
    width: "calc(110 * var(--card-u))",
    display: "flex",
    justifyContent: "space-between",
  },
  guide: { position: "relative", width: 1, height: "100%", backgroundColor: "rgba(31,32,29,.08)" },
  dash: {
    position: "absolute",
    left: "calc(-5 * var(--card-u))",
    width: "calc(11 * var(--card-u))",
    height: "calc(2.5 * var(--card-u))",
    borderRadius: 2,
    backgroundColor: "#F6BF17",
  },
  dashNow: { backgroundColor: "#FF6A13" },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { width: "calc(38 * var(--card-u))", height: "calc(28.5 * var(--card-u))", display: "block" },
  wave: { width: "calc(16 * var(--card-u))", height: "calc(19 * var(--card-u))", display: "block" },
  pan: {
    alignSelf: "center",
    fontSize: "calc(21 * var(--card-u))",
    fontWeight: 300,
    letterSpacing: "0.01em",
    lineHeight: 1,
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  dots: { color: "#585652", letterSpacing: "0.06em" },
  foot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "calc(8 * var(--card-u))" },
  exp: { display: "grid", gap: "calc(4 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(10 * var(--card-u))", fontWeight: 400, color: "#585652", whiteSpace: "nowrap" },
  expValue: { fontSize: "calc(15 * var(--card-u))", fontWeight: 400, fontVariantNumeric: "tabular-nums" },
  word: { fontSize: "calc(16 * var(--card-u))", fontWeight: 500, letterSpacing: "0.02em", lineHeight: 1, whiteSpace: "nowrap" },
  visa: { fontSize: "calc(22 * var(--card-u))", fontWeight: 700, fontStyle: "italic", letterSpacing: "-0.01em" },
  amex: {
    paddingBlock: "calc(4 * var(--card-u))",
    paddingInline: "calc(8 * var(--card-u))",
    borderRadius: "calc(8 * var(--card-u))",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.95)",
    backgroundColor: "rgba(255,255,255,.55)",
    fontSize: "calc(11 * var(--card-u))",
    fontWeight: 500,
    letterSpacing: "0.1em",
    lineHeight: 1,
  },
  mc: { display: "block", width: "calc(32 * var(--card-u))", height: "calc(20 * var(--card-u))" },
  lockup: {
    display: "inline-flex",
    alignItems: "center",
    gap: "calc(4 * var(--card-u))",
    fontSize: "calc(16 * var(--card-u))",
    fontWeight: 400,
    lineHeight: 1,
  },
})
