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
 * The acid-yellow block as a card: an olive chip and contactless mark drawn in ink hairlines,
 * the last four as big thin figures after small ink dot groups, a tick ruler, the expiry with a
 * raised year, and the network in a square ink tag. Below 100px wide only one dot group stays.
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
  const slash = expires.indexOf("/")
  const month = slash > 0 ? expires.slice(0, slash) : expires
  const year = slash > 0 ? expires.slice(slash) : ""
  const groups = width >= 100 ? 3 : 1
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 40 30" {...stylex.props(s.chip)}>
          <rect x="0.6" y="0.6" width="38.8" height="28.8" rx="6" fill="#D2D51C" stroke="#0A0A0A" strokeWidth="1.2" />
          <path
            d="M0.6 10.5H12V19.5H0.6M39.4 10.5H28V19.5H39.4M12 15H28M20 0.6V10.5M20 19.5V29.4M12 10.5Q20 7 28 10.5M12 19.5Q20 23 28 19.5"
            fill="none"
            stroke="#0A0A0A"
            strokeWidth="1"
          />
        </svg>
        <svg viewBox="0 0 20 24" {...stylex.props(s.wave)}>
          <path d="M3 8Q6.5 12 3 16M8 5Q13 12 8 19M13 2Q19.5 12 13 22" fill="none" stroke="#0A0A0A" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      </span>

      <span aria-hidden="true" {...stylex.props(s.pan)}>
        {Array.from({ length: groups }, (_, g) => (
          <span key={g} {...stylex.props(s.group)}>
            {[0, 1, 2, 3].map((d) => (
              <span key={d} {...stylex.props(s.dot)} />
            ))}
          </span>
        ))}
        <span {...stylex.props(s.last)}>{last4}</span>
      </span>

      <span aria-hidden="true" {...stylex.props(s.ruler)}>
        {Array.from({ length: 29 }, (_, i) => (
          <span key={i} {...stylex.props(s.tick, i % 7 === 0 && s.tickTall)} />
        ))}
      </span>

      <span aria-hidden="true" {...stylex.props(s.foot)}>
        <span {...stylex.props(s.exp)}>
          <span {...stylex.props(s.expLabel)}>{expiresLabel}</span>
          <span {...stylex.props(s.expValue)}>
            {month}
            {year ? <span {...stylex.props(s.year)}>{year}</span> : null}
          </span>
        </span>
        {network ? (
          <span {...stylex.props(s.network)}>{network}</span>
        ) : brand === "amex" ? (
          <span {...stylex.props(s.network, s.networkOutline)}>AMEX</span>
        ) : brand === "visa" ? (
          <span {...stylex.props(s.network)}>VISA</span>
        ) : brand === "mastercard" ? (
          <span {...stylex.props(s.network)}>
            <svg viewBox="0 0 32 20" width={(12.2 * 1.6 * width) / BASE} height={(12.2 * width) / BASE} fill="currentColor" style={{ display: "block" }}>
              <circle cx="10" cy="10" r="10" />
              <circle cx="22" cy="10" r="10" fillOpacity="0.55" />
            </svg>
          </span>
        ) : (
          <span {...stylex.props(s.network)}>
            <HugeiconsIcon
              icon={brand === "paypal" ? PaypalIcon : brand === "applepay" ? AppleIcon : GoogleIcon}
              size={(13 * width) / BASE}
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
    boxSizing: "border-box",
    display: "grid",
    gridTemplateRows: "auto 1fr auto auto",
    aspectRatio: "1.586",
    paddingBlock: "calc(18 * var(--card-u))",
    paddingInline: "calc(20 * var(--card-u))",
    borderRadius: "calc(22 * var(--card-u))",
    overflow: "hidden",
    backgroundColor: "#F1F42B",
    color: "#0A0A0A",
    fontFamily: "inherit",
  },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { width: "calc(38 * var(--card-u))", height: "calc(28.5 * var(--card-u))", display: "block" },
  wave: { width: "calc(17 * var(--card-u))", height: "calc(20 * var(--card-u))", display: "block" },
  pan: {
    alignSelf: "center",
    display: "flex",
    alignItems: "center",
    gap: "calc(12 * var(--card-u))",
    whiteSpace: "nowrap",
  },
  group: { display: "inline-flex", gap: "calc(4 * var(--card-u))" },
  dot: { width: "calc(5 * var(--card-u))", height: "calc(5 * var(--card-u))", borderRadius: 999, backgroundColor: "#0A0A0A" },
  last: {
    fontSize: "calc(34 * var(--card-u))",
    fontWeight: 300,
    letterSpacing: "-0.035em",
    lineHeight: 1,
    fontVariantNumeric: "tabular-nums",
  },
  ruler: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: "calc(9 * var(--card-u))",
    marginBottom: "calc(12 * var(--card-u))",
  },
  tick: { width: "max(1px, calc(1 * var(--card-u)))", height: "calc(4 * var(--card-u))", backgroundColor: "#0A0A0A" },
  tickTall: { height: "calc(9 * var(--card-u))" },
  foot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between" },
  exp: { display: "grid", gap: "calc(4 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(10 * var(--card-u))", color: "#45461A", whiteSpace: "nowrap" },
  expValue: {
    display: "inline-flex",
    alignItems: "flex-start",
    fontSize: "calc(22 * var(--card-u))",
    fontWeight: 300,
    letterSpacing: "-0.03em",
    lineHeight: 1,
    fontVariantNumeric: "tabular-nums",
  },
  year: { fontSize: "0.5em", fontWeight: 400, letterSpacing: 0, marginTop: "0.12em", marginLeft: "0.08em" },
  network: { gap: "calc(4 * var(--card-u))",
    display: "inline-flex",
    alignItems: "center",
    height: "calc(22 * var(--card-u))",
    paddingInline: "calc(7 * var(--card-u))",
    borderRadius: "calc(3 * var(--card-u))",
    backgroundColor: "#0A0A0A",
    color: "#FFFFFF",
    fontSize: "calc(11 * var(--card-u))",
    fontWeight: 500,
    letterSpacing: "0.06em",
    lineHeight: 1,
  },
  word: { fontWeight: 500 },
  networkOutline: { boxSizing: "border-box", backgroundColor: "transparent", color: "#0A0A0A", borderWidth: "max(1px, calc(1.2 * var(--card-u)))", borderStyle: "solid", borderColor: "#0A0A0A", fontWeight: 600 },
})
