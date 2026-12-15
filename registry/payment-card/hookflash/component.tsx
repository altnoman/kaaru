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
const INK = "#1E1214"
const FLAME = "#FF7A3D"

/**
 * A frosted warm glass card: Hookflash's dotted dial arc hung from the top right corner around the contactless mark with its
 * flame knob and two dot eyes, an ink-drawn chip and contactless mark, the masked number big
 * and thin, the expiry under its label and the network name in the heavy uppercase title type.
 * Below 100px wide only the last group of dots stays.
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
  // The dial: a dotted ring and a hairline track around a center off the card's lower right corner.
  const cx = 280
  const cy = 0
  const pt = (deg: number, r: number) => {
    const a = (deg * Math.PI) / 180
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) }
  }
  const dots = Array.from({ length: 16 }, (_, i) => pt(90 + i * 6, 84))
  const a0 = pt(90, 70)
  const a1 = pt(180, 70)
  const knob = pt(160, 70)
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <svg viewBox="0 0 280 177" preserveAspectRatio="xMidYMid slice" aria-hidden="true" {...stylex.props(s.art)}>
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={1.3} fill={INK} fillOpacity={0.35} />
        ))}
        <path d={`M${a0.x} ${a0.y} A70 70 0 0 1 ${a1.x} ${a1.y}`} fill="none" stroke={INK} strokeOpacity={0.18} strokeWidth={1} />
        <path d={`M${a0.x} ${a0.y} A70 70 0 0 1 ${knob.x.toFixed(2)} ${knob.y.toFixed(2)}`} fill="none" stroke={INK} strokeWidth={2.4} strokeLinecap="round" />
        <circle cx={knob.x} cy={knob.y} r={9} fill={FLAME} stroke={INK} strokeWidth={1.5} />
        <circle cx={knob.x - 2.2} cy={knob.y - 1.4} r={1.2} fill={INK} />
        <circle cx={knob.x + 2.2} cy={knob.y - 1.4} r={1.2} fill={INK} />
      </svg>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 40 30" {...stylex.props(s.chip)}>
          <rect x="0.8" y="0.8" width="38.4" height="28.4" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="1.4" />
          <path d="M0.8 10.5H13V19.5H0.8M39.2 10.5H27V19.5H39.2M13 15H27M20 0.8V10.5M20 19.5V29.2M13 10.5Q20 7 27 10.5M13 19.5Q20 23 27 19.5" fill="none" stroke={INK} strokeWidth="1.1" />
        </svg>
        <svg viewBox="0 0 20 24" {...stylex.props(s.wave)}>
          <path d="M3 8Q6 12 3 16M8 5Q13 12 8 19M13 2Q20 12 13 22" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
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
            <svg viewBox="0 0 32 20" width={(20.2 * 1.6 * width) / BASE} height={(20.2 * width) / BASE} fill="currentColor" style={{ display: "block" }}>
              <circle cx="10" cy="10" r="10" />
              <circle cx="22" cy="10" r="10" fillOpacity="0.55" />
            </svg>
          </span>
        ) : (
          <span {...stylex.props(s.network)}>
            <HugeiconsIcon
              icon={brand === "paypal" ? PaypalIcon : brand === "applepay" ? AppleIcon : GoogleIcon}
              size={(21 * width) / BASE}
              color="currentColor"
              strokeWidth={2}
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
    borderRadius: "calc(24 * var(--card-u))",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.6)",
    overflow: "hidden",
    // Frosted glass warmed from inside: a flame wash top left, honey low right.
    backgroundColor: "rgba(255,255,255,.42)",
    backgroundImage:
      "radial-gradient(80% 90% at 0% 0%, rgba(255,138,92,.45) 0%, rgba(255,138,92,0) 70%), radial-gradient(70% 80% at 100% 100%, rgba(255,194,75,.4) 0%, rgba(255,194,75,0) 70%)",
    backdropFilter: "blur(28px) saturate(150%)",
    WebkitBackdropFilter: "blur(28px) saturate(150%)",
    color: INK,
    fontFamily: "inherit",
  },
  art: { position: "absolute", inset: 0, zIndex: -1, width: "100%", height: "100%", display: "block" },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { width: "calc(40 * var(--card-u))", height: "calc(30 * var(--card-u))", display: "block" },
  wave: { width: "calc(17 * var(--card-u))", height: "calc(21 * var(--card-u))", display: "block" },
  pan: {
    alignSelf: "center",
    fontSize: "calc(20 * var(--card-u))",
    fontWeight: 250,
    letterSpacing: "0.04em",
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  foot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between" },
  exp: { display: "grid", gap: "calc(3 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(10 * var(--card-u))", whiteSpace: "nowrap", color: "#5E4A4C" },
  expValue: { fontSize: "calc(15 * var(--card-u))", fontWeight: 500, letterSpacing: "0.02em", fontVariantNumeric: "tabular-nums" },
  network: { display: "inline-flex", alignItems: "center", gap: "calc(4 * var(--card-u))", fontSize: "calc(24 * var(--card-u))", fontWeight: 900, lineHeight: 1, letterSpacing: "0.02em", textTransform: "uppercase" },
  word: { fontSize: "calc(20 * var(--card-u))", textTransform: "none", letterSpacing: "0" },
  amex: { display: "inline-flex", alignItems: "center", height: "calc(24 * var(--card-u))", paddingInline: "calc(7 * var(--card-u))", borderRadius: "calc(8 * var(--card-u))", borderWidth: "max(1px, calc(1.6 * var(--card-u)))", borderStyle: "solid", borderColor: INK, backgroundColor: "#FFFFFF", fontSize: "calc(14 * var(--card-u))", letterSpacing: "0.04em" },
})
