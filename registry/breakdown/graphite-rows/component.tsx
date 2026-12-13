import * as stylex from "@stylexjs/stylex"

import type { BreakdownPart, BreakdownProps } from "../_contract"

type Style = NonNullable<BreakdownPart["style"]>
const ORDER: Style[] = ["solid", "mid", "soft", "dashedAlert", "hatch", "outline"]
const HATCH = "repeating-linear-gradient(135deg, #E3202E 0 1.5px, transparent 1.5px 4px)"

/**
 * One thin segmented bar per row, its name and figure on the line above. In absolute mode a bar's length is
 * its total against the largest row, so size and make-up read together; in share mode every bar runs full
 * width. The last part is usually a dashed red outline for what has nothing behind it yet. Rows with a link
 * open it.
 */
export function Breakdown({ title, subtitle, headline, detail, href, parts, rows, mode = "absolute" }: BreakdownProps) {
  const styleOf = (k: number): Style => parts[k]?.style ?? ORDER[k % ORDER.length]
  const totalOf = (v: number[]) => v.reduce((a, b) => a + b, 0)
  const max = Math.max(1, ...rows.map((r) => totalOf(r.values)))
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
          <ul {...stylex.props(s.rows)}>
            {rows.map((r) => {
              const total = totalOf(r.values) || 1
              const body = (
                <>
                  <span {...stylex.props(s.line)}>
                    <span {...stylex.props(s.name)}>{r.name}</span>
                    {r.valueLabel ? <span {...stylex.props(s.value)}>{r.valueLabel}</span> : null}
                  </span>
                  <span {...stylex.props(s.track)}>
                    <span {...stylex.props(s.bar, s.width(mode === "share" ? "100%" : `${(totalOf(r.values) / max) * 100}%`))}>
                      {parts.map((p, k) =>
                        (r.values[k] ?? 0) > 0 ? (
                          <span key={p.id} title={p.label} {...stylex.props(s.seg, fill[styleOf(k)], s.width(`${((r.values[k] ?? 0) / total) * 100}%`))} />
                        ) : null,
                      )}
                    </span>
                  </span>
                </>
              )
              return (
                <li key={r.id}>
                  {r.href ? (
                    <a href={r.href} {...stylex.props(s.row, s.link)}>
                      {body}
                    </a>
                  ) : (
                    <div {...stylex.props(s.row)}>{body}</div>
                  )}
                </li>
              )
            })}
          </ul>
          <ul {...stylex.props(s.legend)}>
            {parts.map((p, k) => (
              <li key={p.id} {...stylex.props(s.key)}>
                <span {...stylex.props(s.swatch, fill[styleOf(k)])} />
                {p.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

const s = stylex.create({
  width: (w: string) => ({ width: w }),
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
  wrap: { display: "flex", flexDirection: "column", gap: 10, flexGrow: 1 },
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
  rows: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 7, marginTop: "auto" },
  row: { display: "flex", flexDirection: "column", gap: 4, color: "#1C1C1F" },
  line: { display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12 },
  name: { fontSize: 13, fontWeight: 600, minWidth: 0 },
  value: { fontSize: 13, fontVariantNumeric: "tabular-nums", color: "#4A4A50", whiteSpace: "nowrap" },
  track: { display: "flex", height: 9 },
  bar: { display: "flex", gap: 2, height: "100%" },
  seg: { height: "100%", borderRadius: 2, boxSizing: "border-box" },
  legend: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", columnGap: 12, rowGap: 2, fontSize: 11, color: "#7A7A82" },
  key: { display: "inline-flex", alignItems: "center", gap: 6 },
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
