import * as stylex from "@stylexjs/stylex"

import type { StackedChartProps } from "../_contract"

const MOBILE = "@media (max-width: 767px)"
const int = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 })

/**
 * The period as a rail: one column per slot, blue at the bottom with light blue stacked over it. Slots that
 * have happened stand solid and slots still to come are faint. An ink "now" line carries its time label,
 * and blue dots above the rail mark what needs a look, the last one labelled. Columns sit in a flex row
 * and markers use inset-inline-start, so the rail reads right to left in right-to-left layouts.
 */
export function StackedChart({ title, subtitle, labels, series, unit = "", now, pastUntil, markers = [], legend }: StackedChartProps) {
  const [a, b] = series
  const n = labels.length
  const sums = labels.map((_, i) => (a?.values[i] ?? 0) + (b?.values[i] ?? 0))
  const max = Math.max(...sums, 0) || 1
  const tag = markers.filter((m) => m.label).sort((x, y) => y.position - x.position)[0]
  // On a phone only every other label shows when the rail is long.
  const thin = n > 8
  const aria = `${title}. ${labels.map((l, i) => `${l}: ${int.format(sums[i])}${unit}`).join("; ")}.${now ? ` ${now.label}.` : ""}${tag?.label ? ` ${tag.label}.` : ""}`

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.headText)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          <p {...stylex.props(s.subtitle)}>{subtitle}</p>
        </div>
      </header>
      <div {...stylex.props(s.body)}>
        <div {...stylex.props(s.wrap)}>
          <div role="img" aria-label={aria} {...stylex.props(s.plot)}>
            <div {...stylex.props(s.markers)} aria-hidden>
              {markers.map((m, i) => (
                <span key={i} {...stylex.props(s.dot)} style={{ insetInlineStart: `${m.position * 100}%` }} />
              ))}
              {tag ? (
                <span {...stylex.props(s.riskTag)} style={{ insetInlineStart: `${tag.position * 100}%` }}>
                  {tag.label}
                </span>
              ) : null}
            </div>
            <div {...stylex.props(s.cols)}>
              {labels.map((l, i) => (
                <div
                  key={l + i}
                  title={`${l}: ${a ? `${a.label} ${int.format(a.values[i] ?? 0)}${unit}` : ""}${b ? `, ${b.label} ${int.format(b.values[i] ?? 0)}${unit}` : ""}`}
                  {...stylex.props(s.col)}
                  style={{ opacity: pastUntil === undefined || i < pastUntil ? 1 : 0.38 }}
                >
                  {a ? <span {...stylex.props(s.tele)} style={{ height: `${((a.values[i] ?? 0) / max) * 100}%` }} /> : null}
                  {b ? <span {...stylex.props(s.inPerson)} style={{ height: `${((b.values[i] ?? 0) / max) * 100}%` }} /> : null}
                </div>
              ))}
            </div>
            {now ? (
              <span {...stylex.props(s.now)} style={{ insetInlineStart: `${now.position * 100}%` }} aria-hidden>
                <span {...stylex.props(s.nowLabel)}>{now.label}</span>
              </span>
            ) : null}
          </div>
          <div {...stylex.props(s.axis)} aria-hidden>
            {labels.map((l, i) => (
              <span key={l + i} {...stylex.props(s.tick, thin && i % 2 === 1 && s.tickDesk)}>
                {l}
              </span>
            ))}
          </div>
          <ul {...stylex.props(s.legend)}>
            {a ? (
              <li {...stylex.props(s.key)}>
                <span {...stylex.props(s.swatch, s.swTele)} />
                {a.label}
              </li>
            ) : null}
            {b ? (
              <li {...stylex.props(s.key)}>
                <span {...stylex.props(s.swatch, s.swIn)} />
                {b.label}
              </li>
            ) : null}
            {pastUntil !== undefined && legend?.future ? (
              <li {...stylex.props(s.key)}>
                <span {...stylex.props(s.swatch, s.swTele)} style={{ opacity: 0.38 }} />
                {legend.future}
              </li>
            ) : null}
            {markers.length > 0 && legend?.marker ? (
              <li {...stylex.props(s.key)}>
                <span {...stylex.props(s.swDot)} />
                {legend.marker}
              </li>
            ) : null}
          </ul>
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
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12, paddingTop: 18, paddingInline: 20 },
  headText: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flexGrow: 1, flexBasis: 0 },
  title: { margin: 0, fontSize: { default: 16, [MOBILE]: 16.5 }, fontWeight: 500, color: "#2A3342", letterSpacing: "-0.005em", lineHeight: 1.3 },
  subtitle: { margin: 0, fontSize: 12.5, color: "#6E7480", lineHeight: 1.4 },
  body: { padding: 20, paddingTop: 14, flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column" },
  wrap: { display: "flex", flexDirection: "column", gap: 6, minWidth: 0 },
  plot: { position: "relative", height: { default: 150, [MOBILE]: 120 }, paddingTop: 26 },
  markers: { position: "absolute", insetInline: 0, top: 0, height: 22 },
  dot: {
    position: "absolute",
    top: 15,
    width: 7,
    height: 7,
    marginInlineStart: -3.5,
    borderRadius: 999,
    backgroundColor: "#3284F6",
  },
  riskTag: {
    position: "absolute",
    top: 3,
    marginInlineStart: 8,
    fontSize: 11.5,
    fontWeight: 500,
    color: "#2A3342",
    whiteSpace: "nowrap",
    lineHeight: 1,
  },
  cols: {
    display: "flex",
    alignItems: "flex-end",
    gap: { default: 4, [MOBILE]: 2 },
    height: "100%",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "rgba(42,51,66,0.075)",
  },
  col: { flexGrow: 1, flexBasis: 0, height: "100%", display: "flex", flexDirection: "column-reverse", gap: 1 },
  tele: { display: "block", backgroundColor: "#3284F6", borderRadius: "2px 2px 0 0" },
  inPerson: { display: "block", backgroundColor: "#B7D3FC", borderRadius: "2px 2px 0 0" },
  now: {
    position: "absolute",
    top: 22,
    bottom: 0,
    width: 0,
    borderInlineStartWidth: 1.5,
    borderInlineStartStyle: "solid",
    borderInlineStartColor: "#2A3342",
  },
  nowLabel: {
    position: "absolute",
    bottom: "100%",
    insetInlineEnd: 4,
    paddingBottom: 1,
    fontSize: 11.5,
    fontWeight: 600,
    color: "#2A3342",
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  axis: { display: "flex", gap: { default: 4, [MOBILE]: 2 } },
  tick: {
    flexGrow: 1,
    flexBasis: 0,
    textAlign: "center",
    fontSize: 11,
    color: "#6E7480",
    fontVariantNumeric: "tabular-nums",
    minWidth: 0,
    overflow: "hidden",
  },
  tickDesk: { visibility: { default: "visible", [MOBILE]: "hidden" } },
  legend: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", gap: 14, paddingTop: 4, fontSize: 12, color: "#5E6673" },
  key: { display: "inline-flex", alignItems: "center", gap: 6 },
  swatch: { width: 10, height: 10, borderRadius: 2 },
  swTele: { backgroundColor: "#3284F6" },
  swIn: { backgroundColor: "#B7D3FC" },
  swDot: { width: 7, height: 7, borderRadius: 999, backgroundColor: "#3284F6" },
})
