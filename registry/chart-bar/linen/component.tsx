import * as stylex from "@stylexjs/stylex"

import type { BarChartProps } from "../_contract"

const MOBILE = "@media (max-width: 767px)"
const int = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 })

/**
 * Horizontal bars: the name with a quiet line under it on the start side, a soft rounded track filled in
 * blue, a thin ink tick for the previous period, and the figure set firm at the end with its change (a drop
 * is set firmer). A legend names the bar and the tick. Bars grow from the inline start, so they mirror in
 * right-to-left layouts on their own. On phones the bar drops under its name.
 */
export function BarChart({ title, subtitle, data, unit = "", highlight, legend }: BarChartProps) {
  const compare = data.some((d) => d.previous !== undefined)
  const scaleMax = Math.max(...data.map((d) => Math.max(d.value, d.previous ?? 0)), 0) || 1
  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.subtitle)}>{subtitle}</p>
      </header>
      <div {...stylex.props(s.body)}>
        <ul aria-label={title} {...stylex.props(s.list)}>
          {data.map((d) => {
            // With a previous period every bar is the same blue; otherwise the story's bar leads.
            const quiet = !compare && highlight !== undefined && d.label !== highlight
            const aria = `${d.label}: ${int.format(d.value)}${unit}${d.previous !== undefined ? `, previous ${int.format(d.previous)}${unit}` : ""}${d.delta ? `, ${d.delta}` : ""}`
            return (
              <li key={d.label} {...stylex.props(s.row)}>
                <span {...stylex.props(s.name)}>
                  <span {...stylex.props(s.label)}>{d.label}</span>
                  {d.meta ? <span {...stylex.props(s.meta)}>{d.meta}</span> : null}
                </span>
                <span role="img" aria-label={aria} {...stylex.props(s.track)}>
                  <span {...stylex.props(s.fill, quiet && s.fillQuiet)} style={{ width: `${(d.value / scaleMax) * 100}%` }} />
                  {d.previous !== undefined ? (
                    <span {...stylex.props(s.tick)} style={{ insetInlineStart: `calc(${(d.previous / scaleMax) * 100}% - 1px)` }} />
                  ) : null}
                </span>
                <span {...stylex.props(s.value)}>
                  <strong {...stylex.props(s.num)}>
                    {int.format(d.value)}
                    {unit}
                  </strong>
                  {d.delta ? <span {...stylex.props(s.delta, d.deltaDown && s.deltaDown)}>{d.delta}</span> : null}
                </span>
              </li>
            )
          })}
        </ul>
        {legend ? (
          <p aria-hidden {...stylex.props(s.legend)}>
            <span {...stylex.props(s.key)}>
              <span {...stylex.props(s.swatch)} />
              {legend.current}
            </span>
            {compare ? (
              <span {...stylex.props(s.key)}>
                <span {...stylex.props(s.keyTick)} />
                {legend.previous}
              </span>
            ) : null}
          </p>
        ) : null}
      </div>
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
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(42,51,66,0.075)",
    backgroundColor: "#FFFFFF",
    color: "#2A3342",
    fontFamily: "inherit",
  },
  head: { display: "flex", flexDirection: "column", gap: 2, paddingTop: 18, paddingInline: 20 },
  title: { margin: 0, fontSize: { default: 16, [MOBILE]: 16.5 }, fontWeight: 500, color: "#2A3342", letterSpacing: "-0.005em", lineHeight: 1.3 },
  subtitle: { margin: 0, fontSize: 12.5, color: "#6E7480", lineHeight: 1.4 },
  body: { padding: 20, paddingTop: 14, flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column" },
  list: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10 },
  row: {
    display: "grid",
    gridTemplateColumns: { default: "minmax(0, 190px) minmax(0, 1fr) 92px", [MOBILE]: "minmax(0, 1fr) 84px" },
    gridTemplateAreas: { default: '"name track value"', [MOBILE]: '"name value" "track track"' },
    columnGap: 12,
    rowGap: 5,
    alignItems: "center",
  },
  name: { gridArea: "name", display: "flex", flexDirection: "column", minWidth: 0 },
  label: { fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  meta: { fontSize: 11.5, color: "#5E6673", whiteSpace: "nowrap" },
  track: { gridArea: "track", position: "relative", display: "block", height: 10, borderRadius: 8, backgroundColor: "#EFEFF1" },
  fill: { position: "absolute", insetBlock: 0, insetInlineStart: 0, borderRadius: 8, backgroundColor: "#3284F6" },
  fillQuiet: { backgroundColor: "#B7D3FC" },
  tick: { position: "absolute", insetBlock: -3, width: 2, borderRadius: 1, backgroundColor: "#2A3342" },
  value: { gridArea: "value", display: "flex", alignItems: "baseline", justifyContent: "flex-end", gap: 6, whiteSpace: "nowrap" },
  num: { fontSize: 13, fontWeight: 500, fontVariantNumeric: "tabular-nums" },
  delta: { fontSize: 11.5, color: "#5E6673", fontVariantNumeric: "tabular-nums" },
  deltaDown: { color: "#2A3342", fontWeight: 500 },
  legend: { display: "flex", flexWrap: "wrap", gap: 16, margin: 0, marginTop: 14, fontSize: 11.5, color: "#5E6673" },
  key: { display: "inline-flex", alignItems: "center", gap: 6 },
  swatch: { width: 14, height: 8, borderRadius: 2, backgroundColor: "#3284F6" },
  keyTick: { width: 2, height: 12, borderRadius: 1, backgroundColor: "#2A3342" },
})
