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

/**
 * The page's one loud surface as a card: electric-blue stock with a hatched panel down the right
 * edge ending in a lime cap, a lime chip with ink contacts, a white contactless mark, the number in
 * light figures and the expiry under a pale label. Below 100px wide only the last group of dots stays.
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
  const read = label ?? `${network ?? NAMES[brand]} ending ${last4}, ${expiresLabel.toLowerCase()} ${expires}`
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <span aria-hidden="true" {...stylex.props(s.hatch)}>
        <span {...stylex.props(s.cap)} />
      </span>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 40 30" {...stylex.props(s.chip)}>
          <rect x="0" y="0" width="40" height="30" rx="3" fill="#E2FF4D" />
          <path
            d="M0 10.5H12.5V19.5H0M40 10.5H27.5V19.5H40M12.5 15H27.5M20 0V10.5M20 19.5V30M12.5 10.5H27.5M12.5 19.5H27.5"
            fill="none"
            stroke="#0A0A0A"
            strokeWidth="1"
          />
        </svg>
        <svg viewBox="0 0 20 24" {...stylex.props(s.wave)}>
          <path d="M3 8Q6.5 12 3 16M8 5Q13 12 8 19M13 2Q19.5 12 13 22" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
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
        {network ? (
          <span {...stylex.props(s.network)}>{network}</span>
        ) : brand === "amex" ? (
          <span {...stylex.props(s.network)}><span {...stylex.props(s.amex)}>AMEX</span></span>
        ) : brand === "visa" ? (
          <span {...stylex.props(s.network)}>VISA</span>
        ) : brand === "mastercard" ? (
          <span {...stylex.props(s.network)}>
            <svg viewBox="0 0 32 20" width={(18.0 * 1.6 * width) / BASE} height={(18.0 * width) / BASE} fill="currentColor" style={{ display: "block" }}>
              <circle cx="10" cy="10" r="10" />
              <circle cx="22" cy="10" r="10" fillOpacity="0.55" />
            </svg>
          </span>
        ) : (
          <span {...stylex.props(s.network)}>
            <HugeiconsIcon
              icon={brand === "paypal" ? PaypalIcon : brand === "applepay" ? AppleIcon : GoogleIcon}
              size={(19 * width) / BASE}
              color="currentColor"
              strokeWidth={1.5}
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
    isolation: "isolate",
    boxSizing: "border-box",
    display: "grid",
    gridTemplateRows: "auto 1fr auto",
    aspectRatio: "1.586",
    paddingBlock: "calc(18 * var(--card-u))",
    paddingInline: "calc(20 * var(--card-u))",
    borderRadius: "calc(6 * var(--card-u))",
    overflow: "hidden",
    backgroundColor: "#012FFF",
    color: "#FFFFFF",
    fontFamily: "inherit",
  },
  // The hatched track from the meters, stood on end down the right edge, with the lime cap on top.
  hatch: {
    position: "absolute",
    zIndex: -1,
    top: 0,
    bottom: 0,
    right: 0,
    width: "20%",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#2A50FF",
    backgroundImage: "repeating-linear-gradient(90deg, rgba(255,255,255,.4) 0 1px, transparent 1px 5px)",
  },
  cap: { height: "calc(6 * var(--card-u))", backgroundColor: "#E2FF4D" },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between", paddingTop: "calc(4 * var(--card-u))" },
  chip: { width: "calc(38 * var(--card-u))", height: "calc(28.5 * var(--card-u))", display: "block" },
  wave: { width: "calc(17 * var(--card-u))", height: "calc(20 * var(--card-u))", display: "block" },
  pan: {
    alignSelf: "center",
    fontSize: "calc(18 * var(--card-u))",
    fontWeight: 300,
    letterSpacing: "0.02em",
    lineHeight: 1,
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },
  mask: { color: "#D6DCFF", letterSpacing: "0.02em" },
  foot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between" },
  exp: { display: "grid", gap: "calc(4 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(10 * var(--card-u))", color: "#D6DCFF", whiteSpace: "nowrap" },
  expValue: { fontSize: "calc(16 * var(--card-u))", fontWeight: 400, fontVariantNumeric: "tabular-nums" },
  network: { display: "inline-flex", alignItems: "center", gap: "calc(4 * var(--card-u))",
    fontSize: "calc(20 * var(--card-u))",
    fontWeight: 500,
    letterSpacing: "0.04em",
    lineHeight: 1,
    color: "#FFFFFF",
  },
  word: { fontSize: "calc(16 * var(--card-u))", fontWeight: 500, letterSpacing: "0.01em" },
  amex: { display: "inline-flex", alignItems: "center", height: "calc(20 * var(--card-u))", paddingInline: "calc(5 * var(--card-u))", borderRadius: "calc(2 * var(--card-u))", borderWidth: "max(1px, calc(1.2 * var(--card-u)))", borderStyle: "solid", borderColor: "#FFFFFF", fontSize: "calc(12 * var(--card-u))", fontWeight: 500, letterSpacing: "0.08em" },
})
