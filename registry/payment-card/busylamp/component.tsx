import * as stylex from "@stylexjs/stylex"
import type { PaymentCardProps } from "../_contract"

/** The card's own drawing is 280px wide; every size below is that drawing's px, scaled by the width. */
const BASE = 280

/* Dot-matrix glyphs on a 5×7 grid; "*" is a masked digit (one lamp), " " a group gap. Unknown characters are skipped. */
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
  "*": [".", ".", ".", "#", ".", ".", "."],
  " ": ["..", "..", "..", "..", "..", "..", ".."],
}

/** Lays out lamps for a string; masked digits draw dim, the rest lit. Returns the drawing in pitch units of 1. */
function lamps(text: string) {
  let x = 0
  const dots: { cx: number; cy: number; dim: boolean }[] = []
  for (const c of [...text]) {
    const g = GLYPHS[c]
    if (!g) continue
    g.forEach((row, y) => [...row].forEach((ch, i) => ch === "#" && dots.push({ cx: x + i + 0.5, cy: y + 0.5, dim: c === "*" })))
    x += g[0].length + 1
  }
  return { dots, cols: Math.max(1, x - 1) }
}

/** Dot-matrix text drawn at `pitch` card-px per lamp. */
function Dots({ text, pitch }: { text: string; pitch: number }) {
  const { dots, cols } = lamps(text)
  return (
    <svg
      viewBox={`0 0 ${cols} 7`}
      style={{ width: `calc(${cols * pitch} * var(--card-u))`, height: `calc(${7 * pitch} * var(--card-u))` }}
      {...stylex.props(s.dots)}
    >
      {dots.map((d, i) => (
        <circle key={i} cx={d.cx} cy={d.cy} r={0.4} fill={d.dim ? "#5D5F66" : "#F4F4F5"} />
      ))}
    </svg>
  )
}

/**
 * The near-black money card as a card: a charcoal chip whose contacts are lime ticks, the amber
 * lamp beside the contactless mark, the number and expiry in dot-matrix numerals (masked digits
 * as dim single lamps) and the network in heavy type. Below 100px wide only the last group of dots stays.
 */
export function PaymentCard({
  last4,
  expires,
  network = "VISA",
  expiresLabel = "Valid thru",
  width = BASE,
  label,
}: PaymentCardProps) {
  const read = label ?? `${network} ending ${last4}, ${expiresLabel.toLowerCase()} ${expires}`
  const pan = `${width >= 100 ? "**** **** " : ""}**** ${last4}`
  return (
    <span role="img" aria-label={read} {...stylex.props(s.card, s.size(width))}>
      <span aria-hidden="true" {...stylex.props(s.top)}>
        <svg viewBox="0 0 40 30" {...stylex.props(s.chip)}>
          <rect x="0" y="0" width="40" height="30" rx="7" fill="#2A2B30" />
          {[6, 13.5, 21].map((y) => (
            <g key={y}>
              <rect x="6" y={y} width="10" height="3" rx="1.5" fill="#E4F24A" />
              <rect x="24" y={y} width="10" height="3" rx="1.5" fill={y === 21 ? "#34353B" : "#E4F24A"} />
            </g>
          ))}
        </svg>
        <span {...stylex.props(s.signal)}>
          <span {...stylex.props(s.lamp)} />
          <svg viewBox="0 0 20 24" {...stylex.props(s.wave)}>
            <path d="M3 8Q6.5 12 3 16M8 5Q13 12 8 19M13 2Q19.5 12 13 22" fill="none" stroke="#A3A5AC" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </span>
      </span>
      <span aria-hidden="true" {...stylex.props(s.pan)}>
        <Dots text={pan} pitch={3.6} />
      </span>
      <span aria-hidden="true" {...stylex.props(s.foot)}>
        <span {...stylex.props(s.exp)}>
          <span {...stylex.props(s.expLabel)}>{expiresLabel}</span>
          <Dots text={expires} pitch={2.2} />
        </span>
        <span {...stylex.props(s.network)}>{network}</span>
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
    borderRadius: "calc(20 * var(--card-u))",
    overflow: "hidden",
    backgroundColor: "#1C1D21",
    color: "#F4F4F5",
    fontFamily: "inherit",
  },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { width: "calc(38 * var(--card-u))", height: "calc(28.5 * var(--card-u))", display: "block" },
  signal: { display: "inline-flex", alignItems: "center", gap: "calc(6 * var(--card-u))" },
  lamp: { width: "calc(7 * var(--card-u))", height: "calc(7 * var(--card-u))", borderRadius: "50%", backgroundColor: "#F5A524" },
  wave: { width: "calc(17 * var(--card-u))", height: "calc(20 * var(--card-u))", display: "block" },
  pan: { alignSelf: "center", display: "flex" },
  dots: { display: "block", flexShrink: 0, overflow: "visible" },
  foot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between" },
  exp: { display: "grid", gap: "calc(5 * var(--card-u))", lineHeight: 1 },
  expLabel: { fontSize: "calc(10 * var(--card-u))", fontWeight: 500, color: "#A3A5AC", whiteSpace: "nowrap" },
  network: {
    fontSize: "calc(19 * var(--card-u))",
    fontWeight: 700,
    letterSpacing: "-0.01em",
    lineHeight: 1,
    color: "#F4F4F5",
  },
})
