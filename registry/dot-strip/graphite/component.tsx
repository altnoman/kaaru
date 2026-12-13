import * as stylex from "@stylexjs/stylex"

import type { DotStripProps } from "../_contract"

/**
 * The worst item as a headline, then every item as a dot on one even axis with plain tick labels under it.
 * Dot size follows volume, so a slow, busy item stands out from a slow, quiet one. Only the called-out dot is
 * solid red; the rest are pale blue with a blue ring.
 */
export function DotStrip({ title, subtitle, headline, aside, detail, href, dots, axisMax, ticks }: DotStripProps) {
  const maxWeight = Math.max(...dots.map((d) => d.weight ?? 1), 1)
  const max = axisMax || 1
  const at = (v: number) => `${(Math.min(Math.max(v, 0), max) / max) * 100}%`
  const anyFocus = dots.some((d) => d.focus)
  const worst = [...dots].sort((a, b) => b.value - a.value)[0]?.id
  const isFocus = (d: (typeof dots)[number]) => (anyFocus ? !!d.focus : d.id === worst)
  const lead =
    headline || aside || detail ? (
      <>
        {headline || aside ? (
          <span {...stylex.props(s.top)}>
            {headline ? <span {...stylex.props(s.big)}>{headline}</span> : null}
            {aside ? <span {...stylex.props(s.aside)}>{aside}</span> : null}
          </span>
        ) : null}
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
          <div role="img" aria-label={dots.map((d) => `${d.name} ${d.value}`).join(", ")} {...stylex.props(s.plot)}>
            <span {...stylex.props(s.axis)} />
            {dots.map((d) => {
              const size = 6 + ((d.weight ?? 1) / maxWeight) * 12
              return <span key={d.id} title={d.name} {...stylex.props(s.dot, isFocus(d) ? s.dotOn : s.dotOff, s.place(at(d.value), `${size}px`))} />
            })}
            {ticks.map((t) => (
              <span key={t.at} {...stylex.props(s.tick, s.tickAt(at(t.at)))}>
                {t.label}
              </span>
            ))}
          </div>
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
  lead: { display: "flex", flexDirection: "column", gap: 4, color: "#1C1C1F" },
  link: {
    textDecoration: "none",
    borderRadius: 4,
    outline: { default: "none", ":focus-visible": "2px solid #1A8FDB" },
    outlineOffset: 2,
  },
  top: { display: "flex", alignItems: "baseline", flexWrap: "wrap", columnGap: 8, rowGap: 2, minWidth: 0 },
  aside: { fontSize: 13, color: "#4A4A50" },
  big: { fontSize: 28, fontWeight: 500, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", lineHeight: 1, whiteSpace: "nowrap" },
  detail: { fontSize: 12, color: "#7A7A82" },
  plot: { position: "relative", height: 40, marginInline: 10, marginTop: "auto" },
  axis: { position: "absolute", insetInline: 0, top: 12, height: 1, backgroundColor: "#C9C9CF" },
  dot: { position: "absolute", top: 12, borderRadius: "50%", boxSizing: "border-box", transform: "translate(-50%, -50%)" },
  place: (x: string, size: string) => ({ insetInlineStart: x, width: size, height: size }),
  dotOff: { backgroundColor: "#EAF5FD", borderWidth: 1.5, borderStyle: "solid", borderColor: "#1A8FDB" },
  dotOn: { backgroundColor: "#E3202E" },
  tick: { position: "absolute", top: 24, transform: "translateX(-50%)", fontSize: 11, color: "#7A7A82", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  tickAt: (x: string) => ({ insetInlineStart: x }),
})
