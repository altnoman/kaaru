import * as stylex from "@stylexjs/stylex"

import type { BarChartProps } from "../_contract"

const int = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 })

/**
 * Categories as a stack of horizontal charcoal bars on light gray tracks, the name and figure on a line
 * above each one. Bars run against the largest value. When one bar is called out, the rest step back to a
 * lighter charcoal so the story reads first.
 */
export function BarChart({ title, subtitle, data, unit = "", highlight }: BarChartProps) {
  const max = Math.max(1, ...data.map((d) => d.value))
  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.subtitle)}>{subtitle}</p>
      </header>
      <ul aria-label={title} {...stylex.props(s.list)}>
        {data.map((d) => {
          const on = d.label === highlight
          const dim = highlight !== undefined && !on
          return (
            <li key={d.label} aria-current={on ? "true" : undefined} {...stylex.props(s.step)}>
              <span {...stylex.props(s.stepHead)}>
                <span {...stylex.props(s.name, on && s.nameOn)}>{d.label}</span>
                <span {...stylex.props(s.num)}>
                  {int.format(d.value)}
                  {unit}
                </span>
              </span>
              <span aria-hidden {...stylex.props(s.track)}>
                <span {...stylex.props(s.bar, dim && s.dim)} style={{ width: `${Math.max(0, (d.value / max) * 100)}%` }} />
              </span>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

const s = stylex.create({
  card: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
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
  list: { listStyle: "none", margin: 0, paddingTop: 0, paddingInline: 16, paddingBottom: 16, display: "flex", flexDirection: "column", gap: 12 },
  step: { display: "flex", flexDirection: "column", gap: 6, minWidth: 0 },
  stepHead: { display: "flex", justifyContent: "space-between", gap: 12, fontSize: 13, color: "#1C1C1F" },
  name: { minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  nameOn: { fontWeight: 600 },
  num: { fontWeight: 600, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  track: { display: "block", height: 10, borderRadius: 6, backgroundColor: "#E8E8EB", overflow: "hidden" },
  bar: { display: "block", height: "100%", borderRadius: 6, backgroundColor: "#4E504F" },
  dim: { opacity: 0.45 },
})
