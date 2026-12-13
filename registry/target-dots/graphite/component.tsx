import * as stylex from "@stylexjs/stylex"

import type { TargetDotsProps } from "../_contract"

/**
 * One row per item: the name and value on top, then a dot on a 0-to-max line with a thin stem from zero. A
 * dashed ink line marks the target through every row. Rows past the target turn red, with the name and value
 * in full ink; the rest stay blue and muted. The target is named in a footnote.
 */
export function TargetDots({ title, subtitle, headline, detail, href, rows, target, max, targetLabel, higherIsWorse = true }: TargetDotsProps) {
  const top = max || 1
  const at = (v: number) => `${(Math.min(Math.max(v, 0), top) / top) * 100}%`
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
          <div {...stylex.props(s.rows)}>
            {rows.map((r) => {
              const over = higherIsWorse ? r.value > target : r.value < target
              return (
                <div key={r.id} {...stylex.props(s.row)}>
                  <span {...stylex.props(s.name, over && s.nameOver)}>{r.name}</span>
                  <span aria-hidden {...stylex.props(s.track)}>
                    <span {...stylex.props(s.stem, over ? s.stemOver : s.stemOk, s.width(at(r.value)))} />
                    <span {...stylex.props(s.dot, over ? s.dotOver : s.dotOk, s.pos(at(r.value)))} />
                    <span {...stylex.props(s.target, s.pos(at(target)))} />
                  </span>
                  <span {...stylex.props(s.value, !over && s.valueOk)}>{r.valueLabel}</span>
                </div>
              )
            })}
          </div>
          {targetLabel ? <span {...stylex.props(s.foot)}>{targetLabel}</span> : null}
        </div>
      </div>
    </section>
  )
}

const s = stylex.create({
  width: (w: string) => ({ width: w }),
  pos: (x: string) => ({ insetInlineStart: x }),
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
  link: {
    color: "inherit",
    textDecoration: "none",
    borderRadius: 4,
    outline: { default: "none", ":focus-visible": "2px solid #1A8FDB" },
    outlineOffset: 2,
  },
  big: { fontSize: 28, fontWeight: 500, lineHeight: 1, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", color: "#1C1C1F" },
  detail: { fontSize: 12, color: "#7A7A82" },
  rows: { display: "flex", flexDirection: "column", gap: 6, marginTop: "auto" },
  row: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    gridTemplateAreas: '"name value" "track track"',
    alignItems: "center",
    columnGap: 8,
    rowGap: 2,
  },
  name: { gridArea: "name", fontSize: 12, color: "#7A7A82", minWidth: 0 },
  nameOver: { color: "#1C1C1F" },
  track: { gridArea: "track", position: "relative", display: "block", height: 12 },
  stem: { position: "absolute", insetInlineStart: 0, top: 5, height: 2, borderRadius: 1 },
  stemOk: { backgroundColor: "#CDE8FB" },
  stemOver: { backgroundColor: "#E3202E", opacity: 0.35 },
  dot: { position: "absolute", top: 1, width: 10, height: 10, marginInlineStart: -5, borderRadius: "50%" },
  dotOk: { backgroundColor: "#1A8FDB" },
  dotOver: { backgroundColor: "#E3202E" },
  target: {
    position: "absolute",
    top: -3,
    bottom: -3,
    width: 0,
    marginInlineStart: -0.5,
    borderInlineStartWidth: 1,
    borderInlineStartStyle: "dashed",
    borderInlineStartColor: "#1C1C1F",
  },
  value: { gridArea: "value", fontSize: 12, fontWeight: 600, textAlign: "end", fontVariantNumeric: "tabular-nums", color: "#1C1C1F" },
  valueOk: { fontWeight: 400, color: "#7A7A82" },
  foot: { fontSize: 11, color: "#7A7A82" },
})
