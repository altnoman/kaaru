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
const LINE = "rgba(255,255,255,.85)"

/**
 * Amber mesh-gradient stock with Dialtone's white line-art dial drawn across the top,
 * a line-drawn chip and contactless mark, the masked number in thin type, the expiry under its
 * label and the network name. Below 100px wide only the last group of dots stays.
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
      <svg viewBox="0 0 280 177" preserveAspectRatio="xMidYMid slice" aria-hidden="true" {...stylex.props(s.art)}>
        <g fill="none" stroke={LINE} strokeWidth={1}>
          <line x1="92" y1="44" x2="232" y2="36" strokeDasharray="2 3" />
          <line x1="162" y1="10" x2="162" y2="70" strokeDasharray="2 3" />
          {[44, 34, 24, 14].map((rx, i) => (
            <ellipse key={rx} cx="162" cy={40 + i * 1.2} rx={rx + 8} ry={rx / 3 + 3} />
          ))}
        </g>
        <path d="M158 12 L162 4 L166 12 Z" fill={LINE} />
        {[
          [92, 44],
          [232, 36],
          [162, 40],
          [162, 70],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2.2} fill={LINE} />
        ))}
      </svg>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 40 30" {...stylex.props(s.chip)}>
          <rect x="0.75" y="0.75" width="38.5" height="28.5" rx="6" fill="rgba(255,255,255,.28)" stroke={LINE} strokeWidth="1.1" />
          <path d="M0.75 10H13V20H0.75M39.25 10H27V20H39.25M13 15H27M20 0.75V10M20 20V29.25M13 10Q20 7 27 10M13 20Q20 23 27 20" fill="none" stroke={LINE} strokeWidth="1" />
        </svg>
        <svg viewBox="0 0 20 24" {...stylex.props(s.wave)}>
          <path d="M3 8Q6 12 3 16M8 5Q13 12 8 19M13 2Q20 12 13 22" fill="none" stroke="#14161a" strokeWidth="1.3" strokeLinecap="round" />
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
            <svg viewBox="0 0 32 20" width={(18.7 * 1.6 * width) / BASE} height={(18.7 * width) / BASE} fill="currentColor" style={{ display: "block" }}>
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
              strokeWidth={1.2}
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
    borderRadius: "calc(22 * var(--card-u))",
    overflow: "hidden",
    // Dialtone's amber mesh: warm sand at the top left, lemon low on the right, amber between.
    backgroundColor: "#dda54f",
    backgroundImage:
      "radial-gradient(110% 90% at 10% 0%, #d8c3a8 0%, transparent 60%), radial-gradient(110% 90% at 90% 100%, #ead42a 0%, transparent 65%), linear-gradient(160deg, #d6b48e 0%, #dda54f 48%, #e6c936 100%)",
    color: "#14161a",
    fontFamily: "inherit",
  },
  art: { position: "absolute", inset: 0, zIndex: -1, width: "100%", height: "100%", display: "block" },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { width: "calc(40 * var(--card-u))", height: "calc(30 * var(--card-u))", display: "block" },
  wave: { width: "calc(17 * var(--card-u))", height: "calc(21 * var(--card-u))", display: "block" },
  pan: {
    alignSelf: "center",
    fontSize: "calc(18 * var(--card-u))",
    fontWeight: 300,
    letterSpacing: "0.06em",
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  foot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between" },
  exp: { display: "grid", gap: "calc(3 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(10 * var(--card-u))", fontWeight: 400, whiteSpace: "nowrap", color: "rgba(20,22,26,.72)" },
  expValue: { fontSize: "calc(15 * var(--card-u))", fontWeight: 300, letterSpacing: "0.02em", fontVariantNumeric: "tabular-nums" },
  network: { display: "inline-flex", alignItems: "center", gap: "calc(4 * var(--card-u))", fontSize: "calc(20 * var(--card-u))", fontWeight: 300, lineHeight: 1, letterSpacing: "0.08em" },
  word: { fontSize: "calc(17 * var(--card-u))", letterSpacing: "0.04em" },
  amex: { display: "inline-flex", alignItems: "center", height: "calc(20 * var(--card-u))", paddingInline: "calc(6 * var(--card-u))", borderRadius: "calc(6 * var(--card-u))", borderWidth: "max(1px, calc(1 * var(--card-u)))", borderStyle: "solid", borderColor: "#14161a", fontSize: "calc(12 * var(--card-u))", fontWeight: 400, letterSpacing: "0.14em" },
})
