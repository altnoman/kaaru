import * as stylex from "@stylexjs/stylex"

import type { BreakdownProps } from "../_contract"

const int = new Intl.NumberFormat("en-US")

/**
 * Everything planned on one bar: the first part of every row merged into one solid block, then one outlined
 * block per row for its second part, largest first. The largest is hatched in blue, so the row with the most
 * still to come is the first thing after the solid. The two totals sit under the ends.
 */
export function Breakdown({ title, subtitle, headline, detail, href, parts, rows }: BreakdownProps) {
  const done = rows.reduce((n, r) => n + (r.values[0] ?? 0), 0)
  const ahead = rows
    .map((r) => ({ id: r.id, name: r.name, value: r.values.slice(1).reduce((a, b) => a + b, 0) }))
    .filter((g) => g.value > 0)
    .sort((a, b) => b.value - a.value)
  const left = ahead.reduce((n, g) => n + g.value, 0)
  const planned = done + left || 1
  const label = (n: number, k: number) => `${int.format(n)} ${(parts[k]?.label ?? "").toLowerCase()}`.trim()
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
          <div role="img" aria-label={`${label(done, 0)}, ${label(left, 1)}`} {...stylex.props(s.bar)}>
            <span {...stylex.props(s.open, s.grow(done / planned))} />
            {ahead.map((g, i) => (
              <span key={g.id} title={`${g.name} · ${int.format(g.value)}`} {...stylex.props(s.ahead, i === 0 && s.first, s.grow(g.value / planned))} />
            ))}
          </div>
          <div {...stylex.props(s.scale)}>
            <span>{label(done, 0)}</span>
            <span>{label(left, 1)}</span>
          </div>
        </div>
      </div>
    </section>
  )
}

const s = stylex.create({
  grow: (share: number) => ({ flexGrow: share }),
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
  bar: { display: "flex", gap: 3, height: 12, marginTop: "auto" },
  open: { flexBasis: 0, borderRadius: 2, backgroundColor: "#1A8FDB" },
  ahead: { flexBasis: 0, minWidth: 0, borderRadius: 2, borderWidth: 1, borderStyle: "solid", borderColor: "#7CC3F2", boxSizing: "border-box" },
  first: { backgroundImage: "repeating-linear-gradient(135deg, #1A8FDB 0 1.5px, transparent 1.5px 4px)", borderColor: "#1A8FDB" },
  scale: { display: "flex", justifyContent: "space-between", gap: 8, fontSize: 11, color: "#7A7A82", fontVariantNumeric: "tabular-nums" },
})
