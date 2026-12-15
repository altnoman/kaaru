import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { AppleIcon, GoogleIcon, PaypalIcon } from "@hugeicons/core-free-icons"
import { useId } from "react"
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

/** The card's own drawing is 108px wide; every size below is that drawing's px, scaled by the width. */
const BASE = 108

/**
 * A real card in small: graphite stock with a light sweep, EMV chip, contactless mark,
 * masked number, expiry and the network name. Below 100px wide only the last group of
 * dots stays, as on the phone.
 */
export function PaymentCard({
  last4,
  expires,
  brand = "visa",
  network,
  expiresLabel = "Valid thru",
  width = BASE,
  label,
}: PaymentCardProps) {
  const metal = `chip-metal-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const read = label ?? `${network ?? NAMES[brand]} ending ${last4}, ${expiresLabel.toLowerCase()} ${expires}`
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 20 15" {...stylex.props(s.chip)}>
          <defs>
            <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#F3EFE4" />
              <stop offset="0.5" stopColor="#CFC8B6" />
              <stop offset="1" stopColor="#E6E0D0" />
            </linearGradient>
          </defs>
          <rect x="0.5" y="0.5" width="19" height="14" rx="3" fill={`url(#${metal})`} />
          <path
            d="M0.5 5H6.5V10H0.5M19.5 5H13.5V10H19.5M6.5 7.5H13.5M10 0.5V5M10 10V14.5M6.5 5Q10 3.5 13.5 5M6.5 10Q10 11.5 13.5 10"
            fill="none"
            stroke="#A9A190"
            strokeWidth="0.7"
          />
        </svg>
        <svg viewBox="0 0 12 14" {...stylex.props(s.wave)}>
          <path d="M2 4.5Q4 7 2 9.5M5 3Q8 7 5 11M8 1.5Q12 7 8 12.5" fill="none" stroke="rgba(255, 255, 255, 0.7)" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      </span>
      <span aria-hidden="true" {...stylex.props(s.pan)}>
        {width >= 100 ? <span>•••• •••• </span> : null}•••• {last4}
      </span>
      <span aria-hidden="true" {...stylex.props(s.foot)}>
        <span {...stylex.props(s.exp)}>
          <span {...stylex.props(s.expLabel)}>{expiresLabel}</span>
          <span {...stylex.props(s.expValue)}>{expires}</span>
        </span>
        {network ? (
          <span {...stylex.props(s.network)}>{network}</span>
        ) : brand === "amex" ? (
          <span {...stylex.props(s.network)}><span {...stylex.props(s.amex)}>AMEX</span></span>
        ) : brand === "visa" ? (
          <span {...stylex.props(s.network)}>VISA</span>
        ) : brand === "mastercard" ? (
          <span {...stylex.props(s.network)}>
            <svg viewBox="0 0 32 20" width={(10.8 * 1.6 * width) / BASE} height={(10.8 * width) / BASE} fill="currentColor" style={{ display: "block" }}>
              <circle cx="10" cy="10" r="10" />
              <circle cx="22" cy="10" r="10" fillOpacity="0.55" />
            </svg>
          </span>
        ) : (
          <span {...stylex.props(s.network)}>
            <HugeiconsIcon
              icon={brand === "paypal" ? PaypalIcon : brand === "applepay" ? AppleIcon : GoogleIcon}
              size={(10 * width) / BASE}
              color="currentColor"
              strokeWidth={1.6}
            />
            <span {...stylex.props(s.word)}>{brand === "paypal" ? "PayPal" : "Pay"}</span>
          </span>
        )}
      </span>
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
    alignContent: "space-between",
    aspectRatio: "1.586",
    paddingBlock: "calc(8 * var(--card-u))",
    paddingInline: "calc(9 * var(--card-u))",
    borderRadius: "calc(12 * var(--card-u))",
    overflow: "hidden",
    // Graphite stock, a soft diagonal light sweep and a faint violet corner, like light on a real card.
    backgroundColor: "#3A3B37",
    backgroundImage:
      "linear-gradient(115deg, rgba(255, 255, 255, 0) 30%, rgba(255, 255, 255, 0.16) 46%, rgba(255, 255, 255, 0) 62%), radial-gradient(120% 90% at 100% 100%, rgba(166, 115, 238, 0.22) 0%, rgba(166, 115, 238, 0) 60%), linear-gradient(160deg, #55564F 0%, #3A3B37 55%, #2F302C 100%)",
    color: "#FFFFFF",
  },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { width: "calc(18 * var(--card-u))", height: "calc(13.5 * var(--card-u))", display: "block" },
  wave: { width: "calc(9 * var(--card-u))", height: "calc(11 * var(--card-u))", display: "block" },
  pan: {
    alignSelf: "center",
    fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace',
    fontSize: "calc(7.5 * var(--card-u))",
    letterSpacing: "0.04em",
    whiteSpace: "nowrap",
    color: "rgba(255, 255, 255, 0.9)",
  },
  foot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between" },
  exp: { display: "grid", gap: "calc(1 * var(--card-u))", lineHeight: 1 },
  expValue: {
    fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace',
    fontWeight: 500,
    fontSize: "calc(9.5 * var(--card-u))",
    letterSpacing: "0.04em",
  },
  expLabel: {
    fontWeight: 400,
    fontSize: "calc(6 * var(--card-u))",
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    whiteSpace: "nowrap",
    color: "rgba(255, 255, 255, 0.6)",
  },
  network: { display: "inline-flex", alignItems: "center", gap: "calc(2 * var(--card-u))", fontStyle: "italic", fontWeight: 800, fontSize: "calc(11 * var(--card-u))", lineHeight: 1, letterSpacing: "0.02em", color: "#FFFFFF" },
  word: { fontStyle: "normal", fontWeight: 700, fontSize: "calc(8.5 * var(--card-u))", letterSpacing: "0.01em" },
  amex: { display: "inline-flex", alignItems: "center", height: "calc(10 * var(--card-u))", paddingInline: "calc(2.5 * var(--card-u))", borderRadius: "calc(2 * var(--card-u))", borderWidth: "max(1px, calc(0.8 * var(--card-u)))", borderStyle: "solid", borderColor: "rgba(255, 255, 255, 0.85)", fontStyle: "normal", fontWeight: 700, fontSize: "calc(6.5 * var(--card-u))", letterSpacing: "0.08em" },
})
