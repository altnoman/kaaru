"use client"

import * as stylex from "@stylexjs/stylex"

import type { TallyProps, TallyStatus } from "../_contract"

type Style = NonNullable<TallyStatus["style"]>
const ORDER: Style[] = ["solid", "outline", "alert"]

/**
 * Every item as one rounded square, grouped by what happened to it: solid blue, outlined blue, then solid
 * red. The counts sit underneath with a small swatch each, and one underlined link points at the item that
 * needs a new plan.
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

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.subtitle)}>{subtitle}</p>
      </header>
      <div {...stylex.props(s.pad)}>
        <div {...stylex.props(s.wrap)}>
          {headline || detail ? (
            <div {...stylex.props(s.lead)}>
              {headline ? <span {...stylex.props(s.big)}>{headline}</span> : null}
              {detail ? <span {...stylex.props(s.detail)}>{detail}</span> : null}
            </div>
          ) : null}
          <div aria-hidden {...stylex.props(s.squares)}>
            {sorted.map((i) => (
              <span key={i.id} title={i.title} {...stylex.props(s.square, fill[styleOf(i.status)])} />
            ))}
          </div>
          <div {...stylex.props(s.counts)}>
            {statuses.map((c) => (
              <span key={c.id} {...stylex.props(s.count)}>
                <span {...stylex.props(s.countTop)}>
                  <span {...stylex.props(s.swatch, fill[styleOf(c.id)])} />
                  <span {...stylex.props(s.countValue)}>{countOf(c)}</span>
                </span>
                <span {...stylex.props(s.countLabel)}>{c.label}</span>
              </span>
            ))}
          </div>
          {cta ? (
            cta.href ? (
              <a href={cta.href} onClick={onCta} {...stylex.props(s.cta)}>
                {cta.label}
              </a>
            ) : (
              <button type="button" onClick={onCta} {...stylex.props(s.cta, s.ctaButton)}>
                {cta.label}
              </button>
            )
          ) : null}
        </div>
      </div>
    </section>
  )
}

const s = stylex.create({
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
  wrap: { display: "flex", flexDirection: "column", gap: 8, flexGrow: 1 },
  lead: { display: "flex", flexDirection: "column", gap: 4 },
  big: { fontSize: 28, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", color: "#1C1C1F" },
  detail: { fontSize: 12, color: "#7A7A82" },
  squares: { display: "flex", gap: 4, marginTop: "auto" },
  square: { flex: 1, minWidth: 0, height: 28, borderRadius: 4, maxWidth: 44, boxSizing: "border-box" },
  counts: { display: "flex", flexWrap: "wrap", columnGap: 16, rowGap: 8 },
  count: { display: "flex", flexDirection: "column", gap: 1 },
  countTop: { display: "inline-flex", alignItems: "center", gap: 6 },
  swatch: { width: 9, height: 9, borderRadius: 2, boxSizing: "border-box" },
  countValue: { fontSize: 15, fontWeight: 600, fontVariantNumeric: "tabular-nums", color: "#1C1C1F" },
  countLabel: { fontSize: 11, color: "#7A7A82" },
  cta: {
    fontSize: 13,
    fontWeight: 500,
    color: "#1C1C1F",
    textDecoration: "underline",
    textUnderlineOffset: 3,
    width: "fit-content",
    borderRadius: 4,
    outline: { default: "none", ":focus-visible": "2px solid #1A8FDB" },
    outlineOffset: 2,
  },
  ctaButton: { padding: 0, margin: 0, borderWidth: 0, backgroundColor: "transparent", fontFamily: "inherit", cursor: "pointer", textAlign: "start" },
})

const fill = stylex.create({
  solid: { backgroundColor: "#1A8FDB" },
  outline: { backgroundColor: "#EAF5FD", borderWidth: 1.5, borderStyle: "solid", borderColor: "#1A8FDB" },
  alert: { backgroundColor: "#E3202E" },
})
