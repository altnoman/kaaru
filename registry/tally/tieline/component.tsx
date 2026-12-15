import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

import type { TallyProps, TallyStatus } from "../_contract"

type Style = NonNullable<TallyStatus["style"]>
const ORDER: Style[] = ["solid", "outline", "alert"]

/**
 * Tieline's compact frosted tile: a dot-matrix headline with a muted note, then one small square per
 * item in rows of 25 (soft gray, orchid outline, pale gray), and the title with a quiet round arrow.
 */
export function Tally({ title, subtitle, headline, detail, items, statuses, cta, onCta }: TallyProps) {
  const styleOf = (id: string): Style => {
    const k = statuses.findIndex((x) => x.id === id)
    return statuses[k]?.style ?? ORDER[Math.min(Math.max(k, 0), ORDER.length - 1)]
  }
  const rank = (id: string) => {
    const k = statuses.findIndex((x) => x.id === id)
    return k < 0 ? statuses.length : k
  }
  const sorted = [...items].sort((a, b) => rank(a.status) - rank(b.status))
  const countOf = (st: TallyStatus) => st.count ?? String(items.filter((i) => i.status === st.id).length)
  const summary = statuses.map((st) => `${countOf(st)} ${st.label}`).join(", ")

  return (
    <section {...stylex.props(s.tile)}>
      <div {...stylex.props(s.viz)}>
        {headline || detail ? (
          <span {...stylex.props(s.big)}>
            {headline ? <span {...stylex.props(s.bigFigure)}>{headline}</span> : null}
            {detail ? <span {...stylex.props(s.bigNote)}>{detail}</span> : null}
          </span>
        ) : null}
        <span role="img" aria-label={summary} {...stylex.props(s.waffle)}>
          {sorted.map((i) => (
            <span key={i.id} title={i.title} {...stylex.props(s.sq, fill[styleOf(i.status)])} />
          ))}
        </span>
      </div>
      <div {...stylex.props(s.foot)}>
        <div {...stylex.props(s.titles)}>
          <h3 {...stylex.props(s.title)}>{title}</h3>
          <p {...stylex.props(s.subtitle)}>{subtitle}</p>
        </div>
        {cta ? (
          cta.href ? (
            <a href={cta.href} onClick={onCta} aria-label={cta.label} title={cta.label} {...stylex.props(s.go)}>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} strokeWidth={1.6} aria-hidden />
            </a>
          ) : (
            <button type="button" onClick={onCta} aria-label={cta.label} title={cta.label} {...stylex.props(s.go)}>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} strokeWidth={1.6} aria-hidden />
            </button>
          )
        ) : null}
      </div>
    </section>
  )
}

const fill = stylex.create({
  solid: { backgroundColor: "#C9C8C0" },
  outline: { backgroundColor: "transparent", outlineWidth: 1, outlineStyle: "solid", outlineColor: "#B98AF7", outlineOffset: -1 },
  alert: { backgroundColor: "#E2E1DA" },
})

const s = stylex.create({
  tile: {
    boxSizing: "border-box",
    display: "grid",
    gridTemplateRows: "1fr auto",
    gap: 10,
    minWidth: 0,
    width: "100%",
    height: "100%",
    margin: 0,
    paddingTop: 12,
    paddingBottom: 8,
    paddingLeft: 14,
    paddingRight: 8,
    borderRadius: 24,
    color: "#0E0E0C",
    backgroundImage: "linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.6) 100%)",
    backdropFilter: "blur(24px) saturate(160%)",
    WebkitBackdropFilter: "blur(24px) saturate(160%)",
  },
  viz: { display: "grid", alignContent: "start", gap: 8, paddingRight: 6 },
  // The big figure: dot-matrix digits with a sans note on the same baseline.
  big: { display: "flex", alignItems: "baseline", gap: 4, fontSize: 26, lineHeight: 1, color: "#0E0E0C", minWidth: 0 },
  bigFigure: { fontFamily: '"Doto", ui-monospace, Menlo, monospace', fontWeight: 900, whiteSpace: "nowrap" },
  bigNote: { whiteSpace: "nowrap", fontWeight: 400, fontSize: 11, letterSpacing: 0, color: "#6B6A64", marginLeft: 4, overflow: "hidden", textOverflow: "ellipsis" },
  // One square per item, 25 to a row.
  waffle: { display: "grid", gridTemplateColumns: "repeat(25, minmax(0, 1fr))", gap: 2 },
  sq: { aspectRatio: "1", borderRadius: 1.5 },
  foot: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 },
  titles: { display: "grid", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 12, fontWeight: 500, lineHeight: 1.25 },
  subtitle: { margin: 0, fontSize: 11, lineHeight: 1.3, color: "#6B6A64" },
  go: {
    flexShrink: 0,
    boxSizing: "border-box",
    display: "grid",
    placeItems: "center",
    width: 32,
    height: 32,
    padding: 0,
    borderWidth: 0,
    borderStyle: "none",
    borderRadius: 999,
    cursor: "pointer",
    color: "#0E0E0C",
    // Quiet on the tile: pink stays with the urgent actions.
    backgroundColor: { default: "#F0EFEA", ":hover": "#E7E6E0" },
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: 2,
    outlineColor: "#A673EE",
    outlineOffset: 2,
  },
})
