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
 * Crossbar's hero gradient as card stock, electric blue through cyan to pale yellow: a frosted
 * white chip, the contactless mark on a frosted disc, the masked number big and light in white,
 * the expiry on a frosted white pill and the network name on a black pill. Below 100px wide
 * only the last group of dots stays.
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
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 40 30" {...stylex.props(s.chip)}>
          <rect x="0" y="0" width="40" height="30" rx="8" fill="rgba(255,255,255,.8)" />
          <path d="M0 10.5H13V19.5H0M40 10.5H27V19.5H40M13 15H27M20 0V10.5M20 19.5V30M13 10.5Q20 7 27 10.5M13 19.5Q20 23 27 19.5" fill="none" stroke="rgba(22,22,22,.3)" strokeWidth="1" />
        </svg>
        <span {...stylex.props(s.disc)}>
          <svg viewBox="0 0 20 24" {...stylex.props(s.wave)}>
            <path d="M3 8Q6 12 3 16M8 5Q13 12 8 19M13 2Q20 12 13 22" fill="none" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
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
          <span {...stylex.props(s.network, s.networkOutline)}>AMEX</span>
        ) : brand === "visa" ? (
          <span {...stylex.props(s.network)}>VISA</span>
        ) : brand === "mastercard" ? (
          <span {...stylex.props(s.network)}>
            <svg viewBox="0 0 32 20" width={(13.7 * 1.6 * width) / BASE} height={(13.7 * width) / BASE} fill="currentColor" style={{ display: "block" }}>
              <circle cx="10" cy="10" r="10" />
              <circle cx="22" cy="10" r="10" fillOpacity="0.55" />
            </svg>
          </span>
        ) : (
          <span {...stylex.props(s.network)}>
            <HugeiconsIcon
              icon={brand === "paypal" ? PaypalIcon : brand === "applepay" ? AppleIcon : GoogleIcon}
              size={(15 * width) / BASE}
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
    aspectRatio: "1.586",
    paddingBlock: "calc(18 * var(--card-u))",
    paddingInline: "calc(20 * var(--card-u))",
    borderRadius: "calc(24 * var(--card-u))",
    overflow: "hidden",
    backgroundColor: "#0135FD",
    backgroundImage: "linear-gradient(160deg, #0135FD 0%, #1D5CFD 36%, #35CFFA 74%, #F2E58C 100%)",
    color: "#FFFFFF",
    fontFamily: "inherit",
  },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { width: "calc(40 * var(--card-u))", height: "calc(30 * var(--card-u))", display: "block" },
  disc: {
    display: "grid",
    placeItems: "center",
    width: "calc(32 * var(--card-u))",
    height: "calc(32 * var(--card-u))",
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,.16)",
  },
  wave: { width: "calc(14 * var(--card-u))", height: "calc(17 * var(--card-u))", display: "block" },
  pan: {
    alignSelf: "center",
    fontSize: "calc(22 * var(--card-u))",
    fontWeight: 300,
    letterSpacing: "0.02em",
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  foot: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: "calc(8 * var(--card-u))" },
  exp: {
    display: "inline-flex",
    alignItems: "center",
    gap: "calc(6 * var(--card-u))",
    height: "calc(28 * var(--card-u))",
    paddingInline: "calc(12 * var(--card-u))",
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,.8)",
    color: "#161616",
    lineHeight: 1,
    whiteSpace: "nowrap",
  },
  expLabel: { fontSize: "calc(11 * var(--card-u))", color: "#4A4A4A" },
  expValue: { fontSize: "calc(13 * var(--card-u))", fontWeight: 500, fontVariantNumeric: "tabular-nums" },
  network: { gap: "calc(5 * var(--card-u))",
    display: "inline-flex",
    alignItems: "center",
    height: "calc(28 * var(--card-u))",
    paddingInline: "calc(12 * var(--card-u))",
    borderRadius: 999,
    backgroundColor: "#161616",
    fontSize: "calc(13 * var(--card-u))",
    fontWeight: 500,
    letterSpacing: "0.04em",
    lineHeight: 1,
    whiteSpace: "nowrap",
  },
  word: { fontWeight: 500, letterSpacing: "0.02em" },
  networkOutline: { boxSizing: "border-box", backgroundColor: "transparent", color: "#161616", borderWidth: "max(1px, calc(1.2 * var(--card-u)))", borderStyle: "solid", borderColor: "#161616", fontWeight: 600 },
})
