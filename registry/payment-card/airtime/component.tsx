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

/* Doto-style dot-matrix glyphs on a 5×7 grid, so the figures draw the same with or without the font. */
const GLYPHS: Record<string, string[]> = {
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": ["..##.", ".#...", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "...#.", ".##.."],
  "/": ["....#", "....#", "...#.", "..#..", ".#...", "#....", "#...."],
}

/** Dot-matrix figures in ink, `pitch` card-px per dot. Unknown characters are skipped. */
function Matrix({ text, pitch }: { text: string; pitch: number }) {
  let x = 0
  const dots: [number, number][] = []
  for (const c of [...text]) {
    const g = GLYPHS[c]
    if (!g) continue
    g.forEach((row, y) => [...row].forEach((ch, i) => ch === "#" && dots.push([x + i + 0.5, y + 0.5])))
    x += 6
  }
  const cols = Math.max(1, x - 1)
  return (
    <svg viewBox={`0 0 ${cols} 7`} style={{ width: `calc(${cols * pitch} * var(--card-u))`, height: `calc(${7 * pitch} * var(--card-u))` }} {...stylex.props(s.matrix)}>
      {dots.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={0.42} fill="#141416" />
      ))}
    </svg>
  )
}

/**
 * Airtime's lime-to-butter gradient card: a charcoal chip with lime contacts, the contactless
 * mark in ink, masked digits as Airtime's outlined usage dots, the last four and the expiry in
 * dot-matrix figures, and the brand mark in ink (Amex in the ink-and-lime tag). Below 100px
 * wide only the last group of dots stays.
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
  const groups = width >= 100 ? 3 : 1
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 40 30" {...stylex.props(s.chip)}>
          <rect x="0" y="0" width="40" height="30" rx="9" fill="#141416" />
          <path d="M0 10.5H13V19.5H0M40 10.5H27V19.5H40M13 15H27M20 0V10.5M20 19.5V30M13 10.5Q20 7.5 27 10.5M13 19.5Q20 22.5 27 19.5" fill="none" stroke="#DDF247" strokeWidth="1.1" />
        </svg>
        <svg viewBox="0 0 20 24" {...stylex.props(s.wave)}>
          <path d="M3 8Q6.5 12 3 16M8 5Q13 12 8 19M13 2Q19.5 12 13 22" fill="none" stroke="#141416" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
      <span aria-hidden="true" {...stylex.props(s.pan)}>
        {Array.from({ length: groups }, (_, g) => (
          <span key={g} {...stylex.props(s.group)}>
            {[0, 1, 2, 3].map((d) => (
              <span key={d} {...stylex.props(s.ring)} />
            ))}
          </span>
        ))}
        <Matrix text={last4} pitch={3.1} />
      </span>
      <span aria-hidden="true" {...stylex.props(s.foot)}>
        <span {...stylex.props(s.exp)}>
          <span {...stylex.props(s.expLabel)}>{expiresLabel}</span>
          <Matrix text={expires} pitch={2} />
        </span>
        <Mark brand={brand} network={network} u={u} />
      </span>
    </span>
  )
}

/** The brand mark in Airtime's ink: wordmarks in Outfit, Amex in the ink-and-lime tag, two overlapping circles for Mastercard, Hugeicons for the rest. */
function Mark({ brand, network, u }: { brand: PaymentCardBrand; network?: string; u: number }) {
  if (network) return <span {...stylex.props(s.word)}>{network}</span>
  if (brand === "visa") return <span {...stylex.props(s.word, s.visa)}>VISA</span>
  if (brand === "amex") return <span {...stylex.props(s.amex)}>AMEX</span>
  if (brand === "mastercard")
    return (
      <svg viewBox="0 0 32 20" {...stylex.props(s.mc)}>
        <circle cx="10" cy="10" r="10" fill="#141416" />
        <circle cx="22" cy="10" r="10" fill="#141416" fillOpacity="0.55" />
      </svg>
    )
  const icon = brand === "paypal" ? PaypalIcon : brand === "applepay" ? AppleIcon : GoogleIcon
  return (
    <span {...stylex.props(s.lockup)}>
      <HugeiconsIcon icon={icon} size={Math.round(19 * u)} strokeWidth={1.7} />
      <span>{brand === "paypal" ? "PayPal" : "Pay"}</span>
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
    borderRadius: "calc(28 * var(--card-u))",
    overflow: "hidden",
    backgroundImage:
      "radial-gradient(90% 100% at 0% 100%, #9FD86C 0%, transparent 60%), radial-gradient(80% 100% at 100% 0%, #F7D96B 0%, transparent 60%), linear-gradient(160deg, #E6EB7A, #B9DD78)",
    color: "#141416",
    fontFamily: "inherit",
  },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { width: "calc(38 * var(--card-u))", height: "calc(28.5 * var(--card-u))", display: "block" },
  wave: { width: "calc(16 * var(--card-u))", height: "calc(19 * var(--card-u))", display: "block" },
  pan: { alignSelf: "center", display: "flex", alignItems: "center", gap: "calc(12 * var(--card-u))" },
  group: { display: "flex", gap: "calc(3.5 * var(--card-u))" },
  ring: {
    boxSizing: "border-box",
    width: "calc(8 * var(--card-u))",
    height: "calc(8 * var(--card-u))",
    borderRadius: 999,
    borderWidth: "calc(1.4 * var(--card-u))",
    borderStyle: "solid",
    borderColor: "#141416",
  },
  matrix: { display: "block", flexShrink: 0 },
  foot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "calc(8 * var(--card-u))" },
  exp: { display: "grid", gap: "calc(5 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(10 * var(--card-u))", color: "#2E2E33", whiteSpace: "nowrap" },
  word: { fontSize: "calc(16 * var(--card-u))", fontWeight: 500, letterSpacing: "0.02em", lineHeight: 1, whiteSpace: "nowrap" },
  visa: { fontSize: "calc(22 * var(--card-u))", fontWeight: 800, fontStyle: "italic", letterSpacing: "-0.02em" },
  amex: {
    display: "inline-flex",
    alignItems: "center",
    height: "calc(22 * var(--card-u))",
    paddingInline: "calc(10 * var(--card-u))",
    borderRadius: 999,
    backgroundColor: "#141416",
    color: "#DDF247",
    fontSize: "calc(11 * var(--card-u))",
    fontWeight: 500,
    letterSpacing: "0.1em",
  },
  mc: { display: "block", width: "calc(32 * var(--card-u))", height: "calc(20 * var(--card-u))" },
  lockup: {
    display: "inline-flex",
    alignItems: "center",
    gap: "calc(4 * var(--card-u))",
    fontSize: "calc(16 * var(--card-u))",
    fontWeight: 500,
    letterSpacing: "-0.01em",
    lineHeight: 1,
  },
})
