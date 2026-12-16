import * as stylex from "@stylexjs/stylex"

import type { BandItem, KpiBandProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const MID = "@media (max-width: 1199px)"
const LAPTOP = "@media (min-width: 861px) and (max-width: 1199px)"

/** A trailing "%" or a spaced unit ("of 5") is set small beside the figure; everything else stays whole. */
function split(value: string): { value: string; unit?: string } {
  const m = value.match(/^(.*\d)(%| [^\d].*)$/)
  return m ? { value: m[1], unit: m[2].trim() } : { value }
}

/**
 * Headline numbers on one white card, parted by hairlines (six across, three below 1200), or a
 * sideways snap carousel of tinted tiles with the next one peeking (phone). Each: label, a big light
 * figure, and a change line led by a triangle: filled lime for good news, gray outline for worse.
 */
export function KpiBand({ title, subtitle, items }: KpiBandProps) {
  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.lede)}>{subtitle}</p>
      </header>
      <ul {...stylex.props(s.grid)}>
        {items.map((k) => (
          <Cell key={k.id} k={k} />
        ))}
      </ul>
    </section>
  )
}

function Cell({ k }: { k: BandItem }) {
  const fig = split(k.value)
  const flat = k.delta === 0
  const up = k.delta > 0
  const good = flat ? true : up === (k.upIsGood ?? true)
  const amount = `${Math.abs(k.delta).toFixed(1)}%`
  const text = flat ? k.comparison : `${amount}${/^vs\b/i.test(k.comparison) ? " " : " · "}${k.comparison}`
  return (
    <li {...stylex.props(s.cell)}>
      <div {...stylex.props(s.btn)}>
        <span {...stylex.props(s.label)} title={k.note}>
          {k.label}
        </span>
        <span {...stylex.props(s.figWrap)}>
          <span {...stylex.props(s.figure)}>{fig.value}</span>
          {fig.unit && <span {...stylex.props(s.unit)}>{fig.unit}</span>}
        </span>
        <span {...stylex.props(s.delta)}>
          {flat ? (
            <span aria-hidden {...stylex.props(s.flat)} />
          ) : (
            <svg width="10" height="9" viewBox="0 0 10 9" aria-hidden {...stylex.props(s.tri, !up && s.down)}>
              <path
                d="M5 1 L9 8 L1 8 Z"
                fill={good ? "#E3E65A" : "none"}
                stroke={good ? "#4E7E6B" : "#8A938D"}
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
            </svg>
          )}
          <span>
            <span {...stylex.props(s.sr)}>{flat ? "" : up ? "Up " : "Down "}</span>
            {text}
            <span {...stylex.props(s.sr)}>{flat ? "" : good ? ", good" : ", worse"}</span>
          </span>
        </span>
      </div>
    </li>
  )
}

const s = stylex.create({
  card: {
    boxSizing: "border-box",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: 16,
    minWidth: 0,
    width: "100%",
    padding: { default: 20, [PHONE]: 18 },
    borderRadius: { default: 28, [PHONE]: 22 },
    overflow: "hidden",
    isolation: "isolate",
    backdropFilter: "blur(32px)",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E0E5E1",
    color: "#10161A",
  },
  head: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.3, color: "#10161A", letterSpacing: "-0.005em" },
  lede: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#535C57" },
  grid: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: { default: "grid", [PHONE]: "flex" },
    gridTemplateColumns: { default: "repeat(6, minmax(0, 1fr))", [MID]: "repeat(3, minmax(0, 1fr))" },
    rowGap: 12,
    gap: { default: null, [PHONE]: 10 },
    overflowX: { default: "visible", [PHONE]: "auto" },
    scrollSnapType: { default: null, [PHONE]: "x mandatory" },
    overscrollBehaviorX: "contain",
    scrollbarWidth: "none",
    marginInline: { default: null, [PHONE]: -18 },
    paddingInline: { default: null, [PHONE]: 18 },
    scrollPaddingInline: { default: null, [PHONE]: 18 },
  },
  cell: {
    minWidth: 0,
    flexShrink: { default: null, [PHONE]: 0 },
    flexBasis: { default: null, [PHONE]: "44%" },
    scrollSnapAlign: { default: null, [PHONE]: "start" },
    borderLeftWidth: { default: 1, ":first-child": 0, [MID]: 0, [PHONE]: 0 },
    borderLeftStyle: "solid",
    borderLeftColor: "#E0E5E1",
    paddingLeft: { default: 18, ":first-child": 0, [MID]: 0, [PHONE]: 0 },
  },
  btn: {
    boxSizing: "border-box",
    backgroundColor: { default: "transparent", ":hover": "#F1F4F1", [PHONE]: "#F1F4F1" },
    width: "100%",
    textAlign: "left",
    display: "flex",
    flexDirection: "column",
    gap: 8,
    padding: { default: 8, [PHONE]: 14 },
    margin: { default: -8, [PHONE]: 0 },
    borderRadius: { default: 16, [PHONE]: 22 },
    color: "#10161A",
    minHeight: { default: null, [PHONE]: 132 },
    transition: "background-color 140ms, transform 140ms",
  },
  label: {
    fontSize: 13,
    color: "#535C57",
    lineHeight: 1.3,
    whiteSpace: { default: "normal", [LAPTOP]: "nowrap" },
    minHeight: { default: "2.6em", [LAPTOP]: null },
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  figWrap: { display: "inline-flex", alignItems: "baseline", gap: 6, minWidth: 0, whiteSpace: "nowrap" },
  figure: {
    fontFamily: 'var(--font-urbanist), Urbanist, var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif',
    fontWeight: 400,
    letterSpacing: "-0.025em",
    lineHeight: 1,
    fontVariantNumeric: "tabular-nums",
    fontSize: { default: 32, "@media (max-width: 1280px)": 28 },
  },
  unit: {
    fontSize: 14,
    color: "#535C57",
    fontFamily: 'var(--font-urbanist), Urbanist, var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif',
    fontWeight: 500,
  },
  delta: { display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#535C57", minWidth: 0, lineHeight: 1.3 },
  tri: { flexShrink: 0 },
  down: { transform: "rotate(180deg)" },
  flat: { width: 10, height: 2, borderRadius: 2, backgroundColor: "#8A938D", flexShrink: 0 },
  sr: { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)", whiteSpace: "nowrap" },
})
