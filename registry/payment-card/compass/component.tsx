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

/** The hub sits in the top right corner; distance rings and spokes spread from it across the card. */
const HUB = { x: 240, y: 32 }
const RINGS = [34, 70, 108, 148, 190, 232]
const STOPS = [
  { x: 168, y: 18, r: 3, fill: "#18181B" },
  { x: 204, y: 56, r: 2.6, fill: "#D71920" },
  { x: 264, y: 72, r: 2.2, fill: "#18181B" },
  { x: 132, y: 44, r: 2, fill: "#9A7433", ring: true },
]
/** Bezel ticks along the bottom edge, every fifth one long like the rim's 30° marks. */
const TICKS = Array.from({ length: 49 }, (_, i) => i)

/**
 * The hub-centered map as a card: white stock with a hairline, dashed distance rings and faint
 * spokes spreading from a red diamond hub in the corner, a compass bezel's ticks along the bottom
 * edge with N in red, a hairline chip, the contactless mark, and the number, expiry and brand
 * mark in ink. Below 100px wide only the last group of dots stays.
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
      <svg aria-hidden="true" viewBox="0 0 280 176.5" {...stylex.props(s.map)}>
        {RINGS.map((r) => (
          <circle key={r} cx={HUB.x} cy={HUB.y} r={r} fill="none" stroke="#D4D4D8" strokeWidth="0.8" strokeDasharray="2 4" />
        ))}
        {STOPS.map((p) => (
          <line key={`l${p.x}`} x1={HUB.x} y1={HUB.y} x2={p.x} y2={p.y} stroke={p.fill === "#D71920" ? "#D71920" : "#18181B"} strokeWidth="0.8" opacity={p.fill === "#D71920" ? 0.6 : 0.22} />
        ))}
        {STOPS.map((p) => (
          <g key={`d${p.x}`}>
            {p.ring ? <circle cx={p.x} cy={p.y} r={p.r + 2} fill="none" stroke="#9A7433" strokeWidth="0.9" /> : null}
            <circle cx={p.x} cy={p.y} r={p.r} fill={p.fill} stroke="#FFFFFF" strokeWidth="1" />
          </g>
        ))}
        <circle cx={HUB.x} cy={HUB.y} r="8" fill="#D71920" opacity="0.18" />
        <rect x={HUB.x - 4.5} y={HUB.y - 4.5} width="9" height="9" transform={`rotate(45 ${HUB.x} ${HUB.y})`} fill="#D71920" stroke="#FFFFFF" strokeWidth="1.4" />
      </svg>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 40 30" {...stylex.props(s.chip)}>
          <rect x="0.5" y="0.5" width="39" height="29" rx="6" fill="#F4F4F5" stroke="#D4D4D8" />
          <path d="M0.5 10.5H13V19.5H0.5M39.5 10.5H27V19.5H39.5M13 15H27M20 0.5V10.5M20 19.5V29.5M13 10.5Q20 7.5 27 10.5M13 19.5Q20 22.5 27 19.5" fill="none" stroke="#A1A1AA" strokeWidth="0.9" />
        </svg>
        <svg viewBox="0 0 20 24" {...stylex.props(s.wave)}>
          <path d="M3 8Q6.5 12 3 16M8 5Q13 12 8 19M13 2Q19.5 12 13 22" fill="none" stroke="#18181B" strokeWidth="1.3" strokeLinecap="round" />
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
      <span aria-hidden="true" {...stylex.props(s.bezel)}>
        <span {...stylex.props(s.north)}>N</span>
        {TICKS.map((i) => (
          <span key={i} {...stylex.props(s.tick, i % 6 === 0 && s.tickLong)} />
        ))}
      </span>
    </span>
  )
}

/** The brand mark in the map's ink: wordmarks in Geist, two overlapping circles for Mastercard, Hugeicons for the rest. */
function Mark({ brand, network, u }: { brand: PaymentCardBrand; network?: string; u: number }) {
  if (network) return <span {...stylex.props(s.word)}>{network}</span>
  if (brand === "visa") return <span {...stylex.props(s.word, s.visa)}>VISA</span>
  if (brand === "amex") return <span {...stylex.props(s.amex)}>AMEX</span>
  if (brand === "mastercard")
    return (
      <svg viewBox="0 0 32 20" {...stylex.props(s.mc)}>
        <circle cx="10" cy="10" r="10" fill="#18181B" />
        <circle cx="22" cy="10" r="10" fill="#18181B" fillOpacity="0.55" />
      </svg>
    )
  const icon = brand === "paypal" ? PaypalIcon : brand === "applepay" ? AppleIcon : GoogleIcon
  return (
    <span {...stylex.props(s.lockup)}>
      <HugeiconsIcon icon={icon} size={Math.round(17 * u)} strokeWidth={1.6} />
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
    gridTemplateRows: "auto 1fr auto auto",
    rowGap: "calc(6 * var(--card-u))",
    aspectRatio: "1.586",
    paddingTop: "calc(16 * var(--card-u))",
    paddingBottom: "calc(8 * var(--card-u))",
    paddingInline: "calc(18 * var(--card-u))",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E4E4E7",
    borderRadius: "calc(12 * var(--card-u))",
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    color: "#18181B",
    fontFamily: "inherit",
  },
  map: { position: "absolute", inset: 0, zIndex: -1, width: "100%", height: "100%", display: "block" },
  top: { display: "flex", alignItems: "center", gap: "calc(10 * var(--card-u))" },
  chip: { width: "calc(36 * var(--card-u))", height: "calc(27 * var(--card-u))", display: "block" },
  wave: { width: "calc(14 * var(--card-u))", height: "calc(17 * var(--card-u))", display: "block" },
  pan: {
    alignSelf: "center",
    fontSize: "calc(19 * var(--card-u))",
    fontWeight: 500,
    letterSpacing: "0.02em",
    lineHeight: 1,
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  dots: { color: "#71717A", letterSpacing: "0.06em" },
  foot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "calc(8 * var(--card-u))" },
  exp: { display: "grid", gap: "calc(4 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(9.5 * var(--card-u))", fontWeight: 500, color: "#6B6B74", whiteSpace: "nowrap" },
  expValue: { fontSize: "calc(13.5 * var(--card-u))", fontWeight: 600, fontVariantNumeric: "tabular-nums" },
  bezel: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    height: "calc(8 * var(--card-u))",
    paddingTop: "calc(4 * var(--card-u))",
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "#E4E4E7",
  },
  north: { fontSize: "calc(7.5 * var(--card-u))", fontWeight: 600, lineHeight: 1, color: "#B8141A" },
  tick: { width: 1, height: "calc(3 * var(--card-u))", backgroundColor: "#A1A1AA" },
  tickLong: { height: "calc(6 * var(--card-u))", backgroundColor: "#6B6B74" },
  word: { fontSize: "calc(15 * var(--card-u))", fontWeight: 600, letterSpacing: "0.02em", lineHeight: 1, whiteSpace: "nowrap" },
  visa: { fontSize: "calc(20 * var(--card-u))", fontWeight: 800, fontStyle: "italic", letterSpacing: "-0.02em" },
  amex: {
    paddingBlock: "calc(3.5 * var(--card-u))",
    paddingInline: "calc(6 * var(--card-u))",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#18181B",
    borderRadius: "calc(4 * var(--card-u))",
    fontSize: "calc(10 * var(--card-u))",
    fontWeight: 600,
    letterSpacing: "0.1em",
    lineHeight: 1,
  },
  mc: { display: "block", width: "calc(32 * var(--card-u))", height: "calc(20 * var(--card-u))" },
  lockup: {
    display: "inline-flex",
    alignItems: "center",
    gap: "calc(4 * var(--card-u))",
    fontSize: "calc(14.5 * var(--card-u))",
    fontWeight: 600,
    letterSpacing: "-0.01em",
    lineHeight: 1,
  },
})
