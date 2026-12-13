import * as stylex from "@stylexjs/stylex"

import type { Lane, LaneTimelineProps } from "../_contract"

/**
 * Who joined when, lane by lane on one time axis. The dashed white band is each lane's grace period, the
 * ink tick is when it was expected, the solid bar is time present (blue for one side, light blue for the
 * other) and the ringed dot is the join. The legend names each grace period. The hatch for time owed past
 * grace, the leave dot and the now line are opt-in through `marks`. Positions use inset-inline-start, so
 * time runs right to left in right-to-left layouts.
 */
export function LaneTimeline({ title, subtitle, range, ticks, now, lanes, statusLabels, marks = {} }: LaneTimelineProps) {
  const span = range.to - range.from || 1
  const clamp = (m: number) => Math.max(range.from, Math.min(range.to, m))
  const at = (m: number) => ((clamp(m) - range.from) / span) * 100
  const pos = (m: number) => `${at(m).toFixed(2)}%`
  const width = (a: number, b: number) => `${Math.max(0, at(b) - at(a)).toFixed(2)}%`
  const end = now ?? range.to
  const status = (l: Lane) => l.statusText ?? statusLabels[l.status]
  const graced = lanes.filter((l) => l.graceLabel)
  const aria = `${title}. ${lanes.map((l) => `${l.label}: ${status(l)}`).join("; ")}.`

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.subtitle)}>{subtitle}</p>
      </header>
      <div {...stylex.props(s.body)}>
        <div role="img" aria-label={aria} {...stylex.props(s.wrap)}>
          {lanes.map((l, li) => {
            const joined = l.joinedAt !== undefined
            const stop = l.leftAt ?? end
            const graceEnd = l.graceUntil ?? l.start
            // Owed time: from the end of grace to the join, or to now when the lane has not joined.
            const owedTo = joined ? l.joinedAt! : l.status === "missed" ? end : graceEnd
            const owed = marks.owed && l.graceUntil !== undefined && owedTo > graceEnd
            const second = l.tone === "secondary"
            return (
              <div key={l.id} {...stylex.props(s.lane)}>
                <div {...stylex.props(s.laneHead)}>
                  <span {...stylex.props(s.name)}>{l.label}</span>
                  <span {...stylex.props(s.status)}>{status(l)}</span>
                </div>
                <div {...stylex.props(s.track)}>
                  {l.graceUntil !== undefined ? (
                    <span {...stylex.props(s.grace)} style={{ insetInlineStart: pos(l.start), width: width(l.start, l.graceUntil) }} title={l.graceLabel} />
                  ) : null}
                  {owed ? <span {...stylex.props(s.owed)} style={{ insetInlineStart: pos(graceEnd), width: width(graceEnd, owedTo) }} /> : null}
                  {joined ? (
                    <>
                      <span {...stylex.props(s.bar, second ? s.secondary : s.primary)} style={{ insetInlineStart: pos(l.joinedAt!), width: width(l.joinedAt!, stop) }} />
                      <span {...stylex.props(s.dot, second ? s.secondDot : s.primaryDot)} style={{ insetInlineStart: pos(l.joinedAt!) }} />
                      {marks.leave && l.leftAt !== undefined ? <span {...stylex.props(s.leave)} style={{ insetInlineStart: pos(l.leftAt) }} /> : null}
                    </>
                  ) : null}
                  <span {...stylex.props(s.start)} style={{ insetInlineStart: pos(l.start) }} />
                  {marks.now && now !== undefined ? (
                    <span {...stylex.props(s.nowLine)} style={{ insetInlineStart: pos(now) }}>
                      {li === 0 ? <span {...stylex.props(s.knob)} /> : null}
                    </span>
                  ) : null}
                </div>
              </div>
            )
          })}
          <div {...stylex.props(s.axis)} aria-hidden>
            {ticks.map((tk, i) => (
              <span
                key={tk.at}
                {...stylex.props(s.tick, i === 0 && at(tk.at) < 4 && s.tickFirst, i === ticks.length - 1 && at(tk.at) > 96 && s.tickLast)}
                style={{ insetInlineStart: pos(tk.at) }}
              >
                {tk.label}
              </span>
            ))}
          </div>
          {graced.length > 0 ? (
            <div {...stylex.props(s.legend)} aria-hidden>
              {graced.map((l) => (
                <span key={l.id} {...stylex.props(s.key)}>
                  <span {...stylex.props(s.swatch)} />
                  {l.graceLabel}
                </span>
              ))}
            </div>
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
  title: { margin: 0, fontSize: { default: 16, "@media (max-width: 767px)": 16.5 }, fontWeight: 500, color: "#2A3342", letterSpacing: "-0.005em", lineHeight: 1.3 },
  subtitle: { margin: 0, fontSize: 12.5, color: "#6E7480", lineHeight: 1.4 },
  body: { padding: 20, paddingTop: 14, flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column" },
  wrap: { display: "flex", flexDirection: "column", gap: 10 },
  lane: { display: "flex", flexDirection: "column", gap: 4 },
  laneHead: { display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12 },
  name: { fontWeight: 500, color: "#2A3342", minWidth: 0 },
  status: { color: "#5E6673", fontVariantNumeric: "tabular-nums", textAlign: "end" },
  track: { position: "relative", height: 18, backgroundColor: "#EFEFF1", borderRadius: 8 },
  grace: {
    position: "absolute",
    insetBlock: 0,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "rgba(42,51,66,0.11)",
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
  },
  // Opt-in: time owed past the grace period, in the fine hatching overdue work wears.
  owed: {
    position: "absolute",
    insetBlock: 0,
    borderRadius: 8,
    backgroundColor: "rgba(29,81,141,0.07)",
    backgroundImage: "repeating-linear-gradient(135deg, rgba(29,81,141,0.12) 0 1px, transparent 1px 6px)",
  },
  bar: { position: "absolute", top: 5, height: 8, borderRadius: 999 },
  primary: { backgroundColor: "#3284F6" },
  secondary: { backgroundColor: "#B7D3FC" },
  dot: {
    position: "absolute",
    top: 3,
    width: 12,
    height: 12,
    marginInlineStart: -6,
    borderRadius: 999,
    borderWidth: 2,
    borderStyle: "solid",
    borderColor: "#FFFFFF",
  },
  primaryDot: { backgroundColor: "#3284F6" },
  secondDot: { backgroundColor: "#B7D3FC" },
  // Opt-in: a hollow dot where the lane left.
  leave: {
    position: "absolute",
    top: 4,
    width: 10,
    height: 10,
    marginInlineStart: -5,
    boxSizing: "border-box",
    borderRadius: 999,
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: "#3284F6",
    backgroundColor: "#FFFFFF",
  },
  start: {
    position: "absolute",
    top: -3,
    bottom: -3,
    width: 0,
    borderInlineStartWidth: 1.5,
    borderInlineStartStyle: "solid",
    borderInlineStartColor: "#2A3342",
  },
  // Opt-in: now as a thin ink line through every lane.
  nowLine: {
    position: "absolute",
    top: -4,
    bottom: -4,
    width: 0,
    borderInlineStartWidth: 1.5,
    borderInlineStartStyle: "solid",
    borderInlineStartColor: "#2A3342",
    pointerEvents: "none",
  },
  knob: {
    position: "absolute",
    top: -4,
    insetInlineStart: -3.75,
    width: 6,
    height: 6,
    borderRadius: 999,
    backgroundColor: "#2A3342",
  },
  axis: { position: "relative", height: 14 },
  tick: {
    position: "absolute",
    top: 0,
    transform: "translateX(-50%)",
    fontSize: 11,
    color: "#6E7480",
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },
  // End labels hang inward so they never leave the card.
  tickFirst: { transform: "none" },
  tickLast: { transform: "translateX(-100%)" },
  legend: { display: "flex", flexWrap: "wrap", gap: 14, fontSize: 12, color: "#5E6673" },
  key: { display: "inline-flex", alignItems: "center", gap: 6 },
  swatch: {
    width: 14,
    height: 10,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "rgba(42,51,66,0.11)",
    borderRadius: 2,
    backgroundColor: "#FFFFFF",
  },
})
