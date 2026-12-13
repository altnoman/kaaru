import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Call02Icon, CallMissed02Icon, Clock01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import type { Lane, LaneTimelineProps } from "../_contract"

const MOBILE = "@media (max-width: 767px)"
const HATCH = "repeating-linear-gradient(135deg, #E3202E 0 1.5px, transparent 1.5px 4px)"
const STATUS_ICON = { on: Call02Icon, late: Clock01Icon, missed: CallMissed02Icon, done: Tick02Icon } as const
const R = 12
const C = 2 * Math.PI * R

const signedMin = (m: number) => `${m > 0 ? "+" : m < 0 ? "−" : ""}${Math.abs(Math.round(m))} min`

/**
 * Each lane runs along its own track on one shared time axis. The comet tail is the time present, fading in
 * from the join; the breadcrumbs mark each tick it has stayed through, and the head is where it is now (or
 * where it left). The ink notch is when the lane was expected and the red hatch is the lateness still owed.
 * The ring on the left fills with the share of the range spent present. Lanes that need a look (late or not
 * joined) stand in full ink and strong blue; the rest stay quiet.
 */
export function LaneTimeline({ title, subtitle, range, ticks, now, lanes, statusLabels }: LaneTimelineProps) {
  const span = range.to - range.from || 1
  const clamp = (m: number) => Math.max(range.from, Math.min(range.to, m))
  const at = (m: number) => `${(((clamp(m) - range.from) / span) * 100).toFixed(2)}%`
  const width = (a: number, b: number) => `${Math.max(0, ((clamp(b) - clamp(a)) / span) * 100).toFixed(2)}%`
  const end = now ?? range.to
  const firstTick = ticks[0]?.at
  const lastTick = ticks[ticks.length - 1]?.at

  const describe = (l: Lane, present: number) => {
    const parts = [l.label, statusLabels[l.status]]
    if (l.detail) parts.push(l.detail)
    if (l.joinedAt !== undefined) parts.push(`${signedMin(l.joinedAt - l.start)} from expected`, `${present} min present`)
    return parts.join(", ")
  }

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          <p {...stylex.props(s.subtitle)}>{subtitle}</p>
        </div>
        <span aria-hidden {...stylex.props(s.key)}>
          <span {...stylex.props(s.keyItem)}>
            <span {...stylex.props(s.swTail)} />
            {statusLabels.on}
          </span>
          <span {...stylex.props(s.keyItem)}>
            <span {...stylex.props(s.swTail, s.swTailOff)} />
            {statusLabels.done}
          </span>
          <span {...stylex.props(s.keyItem)}>
            <span {...stylex.props(s.swShort)} />
            {statusLabels.late} · {statusLabels.missed}
          </span>
        </span>
      </header>

      <div {...stylex.props(s.board)}>
        <div aria-hidden {...stylex.props(s.line, s.scaleRow)}>
          <span {...stylex.props(s.lane, s.scale)}>
            {ticks.map((t) => (
              <span
                key={t.at}
                {...stylex.props(s.scaleLabel, t.at === firstTick && s.scaleFirst, t.at === lastTick && s.scaleLast)}
                style={{ insetInlineStart: at(t.at) }}
              >
                {t.label}
              </span>
            ))}
          </span>
        </div>

        <ul aria-label={title} {...stylex.props(s.list)}>
          {lanes.map((l) => {
            const joined = l.joinedAt !== undefined
            const behind = l.status === "late" || l.status === "missed"
            const stop = clamp(l.leftAt ?? end)
            const present = joined ? Math.max(0, Math.round(stop - l.joinedAt!)) : 0
            // Lateness: from when the lane was due to the join, or to now when it has not joined.
            const owedTo = joined ? l.joinedAt! : l.status === "missed" ? end : l.start
            const owed = behind && owedTo > l.start
            const crumbs = joined ? ticks.filter((t) => t.at > l.joinedAt! && t.at < stop) : []
            const n = crumbs.length || 1
            const lag = joined ? l.joinedAt! - l.start : null
            return (
              <li key={l.id} aria-label={describe(l, present)} {...stylex.props(s.line, s.row)}>
                <span {...stylex.props(s.who)}>
                  <span aria-hidden {...stylex.props(s.ring)}>
                    <svg viewBox="0 0 30 30" width="30" height="30" {...stylex.props(s.ringSvg)}>
                      <circle cx="15" cy="15" r={R} fill="none" strokeWidth="2.5" {...stylex.props(s.ringTrack)} />
                      {present > 0 ? (
                        <circle
                          cx="15"
                          cy="15"
                          r={R}
                          fill="none"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          transform="rotate(-90 15 15)"
                          strokeDasharray={`${C * Math.min(1, present / span)} ${C}`}
                          {...stylex.props(behind ? s.ringOn : s.ringOff)}
                        />
                      ) : null}
                    </svg>
                    <span {...stylex.props(s.ringNum)}>{present}</span>
                  </span>
                  <span {...stylex.props(s.name, !behind && s.quiet)}>{l.label}</span>
                  <span {...stylex.props(s.sub, !behind && s.subQuiet)}>
                    <HugeiconsIcon icon={STATUS_ICON[l.status]} size={13} strokeWidth={1.8} />
                    <span {...stylex.props(s.subText)}>{l.detail ?? statusLabels[l.status]}</span>
                  </span>
                </span>

                <span aria-hidden {...stylex.props(s.lane, s.track)}>
                  <span {...stylex.props(s.base)} />
                  {ticks.map((t) => (
                    <span key={t.at} {...stylex.props(s.grid)} style={{ insetInlineStart: at(t.at) }} />
                  ))}
                  {l.graceUntil !== undefined && l.graceUntil > l.start ? (
                    <span {...stylex.props(s.grace)} style={{ insetInlineStart: at(l.start), width: width(l.start, l.graceUntil) }} />
                  ) : null}
                  {owed ? <span {...stylex.props(s.short)} style={{ insetInlineStart: at(l.start), width: width(l.start, owedTo) }} /> : null}
                  {joined ? (
                    <span
                      {...stylex.props(s.tail, behind ? s.tailOn : s.tailOff)}
                      style={{ insetInlineStart: at(l.joinedAt!), width: width(l.joinedAt!, stop) }}
                    />
                  ) : null}
                  {crumbs.map((t, i) => (
                    <span
                      key={t.at}
                      {...stylex.props(s.dot, behind ? s.crumbOn : s.crumbOff)}
                      style={{ insetInlineStart: at(t.at), width: 4 + i * 0.6, height: 4 + i * 0.6, opacity: 0.25 + (i / n) * 0.55 }}
                    />
                  ))}
                  <span {...stylex.props(s.tick)} style={{ insetInlineStart: at(l.start) }} />
                  {joined ? (
                    <span {...stylex.props(s.dot, s.headDot, behind ? s.headOn : s.headOff)} style={{ insetInlineStart: at(stop) }} />
                  ) : null}
                </span>

                <span {...stylex.props(s.figs)}>
                  <span {...stylex.props(s.occ, !behind && s.quiet)}>{lag === null ? "—" : signedMin(lag)}</span>
                  <span {...stylex.props(s.gap)}>{statusLabels[l.status]}</span>
                </span>
              </li>
            )
          })}
        </ul>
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
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E3E3E6",
    backgroundColor: "#FFFFFF",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  head: { display: "flex", flexWrap: "wrap", alignItems: "flex-start", justifyContent: "space-between", columnGap: 12, rowGap: 8, paddingTop: 16, paddingInline: 16, paddingBottom: 12 },
  titles: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 650, lineHeight: 1.3, color: "#1C1C1F" },
  subtitle: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#7A7A82" },

  board: { display: "flex", flexDirection: "column", paddingInline: 8, paddingBottom: 8 },
  line: {
    display: "grid",
    alignItems: "center",
    columnGap: 16,
    paddingInline: 8,
    gridTemplateColumns: { default: "minmax(180px, 1fr) minmax(0, 2fr) 84px", [MOBILE]: "minmax(0, 1fr) 84px" },
    gridTemplateAreas: { default: '"who lane figs"', [MOBILE]: '"who figs" "lane lane"' },
  },
  scaleRow: { paddingBottom: 2, gridTemplateAreas: { default: '". lane ."', [MOBILE]: '"lane lane"' } },
  scale: { position: "relative", height: 14, marginInline: 6 },
  scaleLabel: {
    position: "absolute",
    top: 0,
    transform: "translateX(-50%)",
    fontSize: 11,
    lineHeight: "14px",
    color: "#7A7A82",
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },
  scaleFirst: { transform: "none" },
  scaleLast: { transform: "translateX(-100%)" },
  list: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" },
  row: { rowGap: 6, paddingBlock: 5, borderRadius: 10 },

  who: {
    gridArea: "who",
    display: "grid",
    gridTemplateColumns: "30px minmax(0, 1fr)",
    gridTemplateAreas: '"ring name" "ring sub"',
    columnGap: 10,
    alignItems: "center",
    minWidth: 0,
  },
  ring: { gridArea: "ring", position: "relative", width: 30, height: 30, display: "grid", placeItems: "center" },
  ringSvg: { position: "absolute", inset: 0 },
  ringTrack: { stroke: "#EAF5FD" },
  ringOn: { stroke: "#1A8FDB" },
  ringOff: { stroke: "#7CC3F2" },
  ringNum: { position: "relative", fontSize: 11, fontWeight: 600, color: "#1C1C1F", fontVariantNumeric: "tabular-nums", lineHeight: 1 },
  name: {
    gridArea: "name",
    alignSelf: "end",
    fontSize: 13,
    fontWeight: 600,
    color: "#1C1C1F",
    minWidth: 0,
    lineHeight: 1.3,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  quiet: { fontWeight: 500, color: "#4A4A50" },
  sub: {
    gridArea: "sub",
    alignSelf: "start",
    display: "flex",
    alignItems: "center",
    gap: 4,
    fontSize: 12,
    color: "#4A4A50",
    whiteSpace: "nowrap",
    overflow: "hidden",
    minWidth: 0,
  },
  subText: { overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 },
  subQuiet: { color: "#7A7A82" },
  lane: { gridArea: "lane", display: "block" },

  track: { position: "relative", height: 22, marginInline: 6 },
  base: { position: "absolute", insetInline: 0, top: "50%", height: 2, marginTop: -1, borderRadius: 1, backgroundColor: "#EAF5FD" },
  grid: { position: "absolute", top: 6, bottom: 6, width: 1, backgroundColor: "#E3E3E6" },
  grace: {
    position: "absolute",
    top: 4,
    bottom: 4,
    boxSizing: "border-box",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#C9C9CF",
    borderRadius: 3,
  },
  tail: { position: "absolute", top: "50%", height: 6, marginTop: -3, borderRadius: 999 },
  tailOn: { backgroundImage: "linear-gradient(to right, transparent, #1A8FDB)" },
  tailOff: { backgroundImage: "linear-gradient(to right, transparent, #7CC3F2)" },
  short: { position: "absolute", top: "50%", height: 6, marginTop: -3, backgroundImage: HATCH },
  dot: { position: "absolute", top: "50%", borderRadius: "50%", transform: "translate(-50%, -50%)" },
  crumbOn: { backgroundColor: "#1A8FDB" },
  crumbOff: { backgroundColor: "#7CC3F2" },
  headDot: { width: 12, height: 12, borderWidth: 2, borderStyle: "solid", borderColor: "#FFFFFF", boxSizing: "content-box" },
  headOn: { backgroundColor: "#1A8FDB" },
  headOff: { backgroundColor: "#7CC3F2" },
  tick: { position: "absolute", top: 2, bottom: 2, width: 2, marginInlineStart: -1, borderRadius: 1, backgroundColor: "#1C1C1F" },

  figs: { gridArea: "figs", display: "flex", flexDirection: "column", alignItems: "flex-end", minWidth: 0, fontVariantNumeric: "tabular-nums" },
  occ: { fontSize: 14, fontWeight: 600, color: "#1C1C1F", whiteSpace: "nowrap" },
  gap: { fontSize: 12, color: "#7A7A82", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" },

  key: { display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 12, rowGap: 4, fontSize: 11, color: "#7A7A82", paddingTop: 2 },
  keyItem: { display: "inline-flex", alignItems: "center", gap: 5, whiteSpace: "nowrap" },
  swTail: { width: 18, height: 6, borderRadius: 999, backgroundImage: "linear-gradient(to right, transparent, #1A8FDB)" },
  swTailOff: { backgroundImage: "linear-gradient(to right, transparent, #7CC3F2)" },
  swShort: { width: 14, height: 6, backgroundImage: HATCH },
})
