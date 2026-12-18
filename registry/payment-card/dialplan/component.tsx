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

/** The card as drawn in the source: 79 × 50 px, tilted 8° to the left. Every size below is in that drawing's px. */
const W = 79
const H = W / 1.58
const TILT = 8
const RAD = (TILT * Math.PI) / 180
const BW = W * Math.cos(RAD) + H * Math.sin(RAD)
const BH = W * Math.sin(RAD) + H * Math.cos(RAD)

/**
 * Dialplan's card in small: sunset stock from rose through coral to tangerine, tilted 8°, a pale
 * peach chip and the last four digits in white at the bottom right. The brand mark sits small in
 * white at the top right. `width` is the card's own width; the tilt needs a little more room.
 * The expiry is read out, not drawn, as in the source.
 */
export function PaymentCard({ last4, expires, brand = "visa", network, expiresLabel = "Valid thru", width = W, label }: PaymentCardProps) {
  const id = `pc-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const read = label ?? `${network ?? NAMES[brand]} ending ${last4}, ${expiresLabel.toLowerCase()} ${expires}`
  const k = width / W
  const x = (BW - W) / 2
  const y = (BH - H) / 2
  // The brand mark's right edge and top, inside the card.
  const r = x + W - 6
  const t = y + 6
  return (
    <svg role="img" aria-label={read} viewBox={`0 0 ${BW} ${BH}`} width={BW * k} height={BH * k} style={{ display: "block", overflow: "visible" }}>
      <g transform={`rotate(-${TILT} ${BW / 2} ${BH / 2})`}>
        <defs>
          <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor="#E0438F" />
            <stop offset="0.55" stopColor="#F2556A" />
            <stop offset="1" stopColor="#F7712B" />
          </linearGradient>
        </defs>
        <rect x={x} y={y} width={W} height={H} rx={5} fill={`url(#${id})`} />
        <rect x={x + 6} y={y + H * 0.3} width={W * 0.2} height={H * 0.22} rx={1.5} fill="#FDE3D3" />
        <text x={x + W - 6} y={y + H - 6} textAnchor="end" fontSize={H * 0.2} fill="#FFFFFF" fontFamily="inherit" letterSpacing="0.06em">
          ···· {last4}
        </text>
        {network ? (
          <text x={r} y={t + 6} textAnchor="end" fontSize={7} fontWeight={700} fill="#FFFFFF" fontFamily="inherit" letterSpacing="0.04em">
            {network}
          </text>
        ) : brand === "visa" ? (
          <text x={r} y={t + 6} textAnchor="end" fontSize={7.5} fontWeight={800} fontStyle="italic" fill="#FFFFFF" fontFamily="inherit" letterSpacing="0.02em">
            VISA
          </text>
        ) : brand === "amex" ? (
          <g>
            <rect x={r - 19} y={t - 0.5} width={19} height={7.5} rx={1.2} fill="none" stroke="#FFFFFF" strokeWidth={0.7} />
            <text x={r - 9.5} y={t + 5} textAnchor="middle" fontSize={4.8} fontWeight={700} fill="#FFFFFF" fontFamily="inherit" letterSpacing="0.08em">
              AMEX
            </text>
          </g>
        ) : brand === "mastercard" ? (
          <g fill="#FFFFFF">
            <circle cx={r - 9} cy={t + 3.5} r={3.6} />
            <circle cx={r - 3.6} cy={t + 3.5} r={3.6} fillOpacity={0.55} />
          </g>
        ) : (
          <g>
            <g transform={`translate(${r - (brand === "paypal" ? 26 : 17.5)} ${t - 0.5})`}>
              <HugeiconsIcon icon={brand === "paypal" ? PaypalIcon : brand === "applepay" ? AppleIcon : GoogleIcon} size={8} color="#FFFFFF" strokeWidth={1.6} />
            </g>
            <text x={r} y={t + 6} textAnchor="end" fontSize={6.5} fontWeight={700} fill="#FFFFFF" fontFamily="inherit">
              {brand === "paypal" ? "PayPal" : "Pay"}
            </text>
          </g>
        )}
      </g>
    </svg>
  )
}
