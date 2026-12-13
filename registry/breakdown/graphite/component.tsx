import * as stylex from "@stylexjs/stylex"

import type { BreakdownPart, BreakdownProps, BreakdownRow } from "../_contract"

type Style = NonNullable<BreakdownPart["style"]>
const ORDER: Style[] = ["solid", "mid", "soft", "hatch", "dashedAlert", "outline"]
const HATCH = "repeating-linear-gradient(135deg, #E3202E 0 1.5px, transparent 1.5px 4px)"

/** The called-out rows: the ones marked `focus`, or else the one with the largest share of the last part. */
function focusOf(rows: BreakdownRow[]) {
  if (rows.some((r) => r.focus)) return new Set(rows.filter((r) => r.focus).map((r) => r.id))
  const share = (r: BreakdownRow) => (r.values[r.values.length - 1] ?? 0) / (r.values.reduce((a, b) => a + b, 0) || 1)
  const top = [...rows].sort((a, b) => share(b) - share(a))[0]
  return new Set(top ? [top.id] : [])
}

/**
 * One full-height 40px column per row, split into its parts as shares: the first part at the base, the last
 * on top. The called-out column stays in full color and the rest fade back, so the one leaning most on the
 * top part reads at a glance. No column labels; a hover names each column.
 */
export function Breakdown({ title, subtitle, headline, detail, href, parts, rows, mode = "share" }: BreakdownProps) {
  const focus = focusOf(rows)
  const styleOf = (k: number): Style => parts[k]?.style ?? ORDER[k % ORDER.length]
  const max = Math.max(1, ...rows.map((r) => r.values.reduce((a, b) => a + b, 0)))
  const lead =
    headline || detail ? (
      <>
        {headline ? <span {...stylex.props(s.big)}>{headline}</span> : null}
        {detail ? <span {...stylex.props(s.detail)}>{detail}</span> : null}
      </>
    ) : null

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.subtitle)}>{subtitle}</p>
      </header>
      <div {...stylex.props(s.pad)}>
        <div {...stylex.props(s.wrap)}>
          {lead ? (
            href ? (
              <a href={href} {...stylex.props(s.lead, s.link)}>
                {lead}
              </a>
            ) : (
              <div {...stylex.props(s.lead)}>{lead}</div>
            )
          ) : null}
          <div {...stylex.props(s.cols)}>
            {rows.map((r) => {
              const total = r.values.reduce((a, b) => a + b, 0)
              return (
                <span
                  key={r.id}
                  title={r.name}
                  {...stylex.props(s.col, mode === "absolute" && s.colAbs(`${(1 - total / max) * 100}%`), !focus.has(r.id) && s.dim)}
                >
                  {parts
                    .map((p, k) => ({ p, k }))
                    .reverse()
                    .map(({ p, k }) => (
                      <span key={p.id} {...stylex.props(s.seg, fill[styleOf(k)], s.h(r.values[k] ?? 0))} />
                    ))}
                </span>
              )
            })}
          </div>
          <div {...stylex.props(s.legend)}>
            {parts.map((p, k) => (
              <span key={p.id} {...stylex.props(s.key)}>
                <span {...stylex.props(s.swatch, fill[styleOf(k)])} />
                {p.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const s = stylex.create({
  h: (share: number) => ({ flexGrow: share }),
  colAbs: (top: string) => ({ marginTop: top }),
  card: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    height: "100%",
    boxSizing: "border-box",
    minWidth: 0,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E3E3E6",
    backgroundColor: "#FFFFFF",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  head: { display: "flex", flexDirection: "column", gap: 2, paddingTop: 16, paddingInline: 16, paddingBottom: 12 },
  title: { margin: 0, fontSize: 15, fontWeight: 650, lineHeight: 1.3, color: "#1C1C1F" },
  subtitle: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#7A7A82" },
  pad: { display: "flex", flexDirection: "column", flexGrow: 1, paddingTop: 0, paddingInline: 16, paddingBottom: 16 },
  wrap: { display: "flex", flexDirection: "column", gap: 6, flexGrow: 1 },
  lead: { display: "flex", flexDirection: "column", gap: 4 },
  link: {
    color: "inherit",
    textDecoration: "none",
    borderRadius: 4,
    outline: { default: "none", ":focus-visible": "2px solid #1A8FDB" },
    outlineOffset: 2,
  },
  big: { fontSize: 28, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", color: "#1C1C1F" },
  detail: { fontSize: 12, color: "#7A7A82" },
  cols: { display: "flex", alignItems: "stretch", gap: 6, height: 40, marginTop: "auto" },
  col: { flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1, borderRadius: 2, overflow: "hidden" },
  dim: { opacity: 0.45 },
  seg: { flexBasis: 0, minHeight: 2, boxSizing: "border-box" },
  legend: { display: "flex", flexWrap: "wrap", columnGap: 12, rowGap: 2, fontSize: 11, color: "#7A7A82" },
  key: { display: "inline-flex", alignItems: "center", gap: 5 },
  swatch: { width: 9, height: 9, borderRadius: 2, boxSizing: "border-box" },
})

const fill = stylex.create({
  solid: { backgroundColor: "#1A8FDB" },
  mid: { backgroundColor: "#7CC3F2" },
  soft: { backgroundColor: "#CDE8FB" },
  hatch: { backgroundImage: HATCH, backgroundColor: "#EAF5FD" },
  dashedAlert: { backgroundColor: "transparent", borderWidth: 1, borderStyle: "dashed", borderColor: "#E3202E" },
  outline: { backgroundColor: "transparent", borderWidth: 1, borderStyle: "solid", borderColor: "#7CC3F2" },
})
