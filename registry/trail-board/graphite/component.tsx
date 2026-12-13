import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"

import type { TrailBoardProps } from "../_contract"

const PHONE = "@media (max-width: 767px)"
const HATCH = "repeating-linear-gradient(135deg, #E3202E 0 1.5px, transparent 1.5px 4px)"
const R = 12
const C = 2 * Math.PI * R

/**
 * Each row runs along its own lane on a shared scale. Fading breadcrumbs and a soft tail show where it was,
 * the ringed head is where it is now, the ink notch is its target and red hatching fills what is still
 * missing between the two. A ring at the start of the row shows how far along it is. Rows that need
 * attention keep full blue and a bold name; the rest step back to a lighter blue.
 */
export function TrailBoard({ title, subtitle, axis, min, max, ringHint, legend, rows }: TrailBoardProps) {
  const span = max - min || 1
  const at = (v: number) => `${((Math.min(max, Math.max(min, v)) - min) / span) * 100}%`

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          <p {...stylex.props(s.subtitle)}>{subtitle}</p>
        </div>
        {legend ? (
          <span {...stylex.props(s.key)}>
            <span {...stylex.props(s.keyItem)}>
              <span {...stylex.props(s.swTail)} />
              {legend.trail}
            </span>
            <span {...stylex.props(s.keyItem)}>
              <span {...stylex.props(s.swHead)} />
              {legend.now}
            </span>
            <span {...stylex.props(s.keyItem)}>
              <span {...stylex.props(s.swShort)} />
              {legend.short}
            </span>
            <span {...stylex.props(s.keyItem)}>
              <span {...stylex.props(s.swTick)} />
              {legend.target}
            </span>
          </span>
        ) : null}
      </header>
      <div {...stylex.props(s.pad)}>
        <div {...stylex.props(s.board)}>
          <div aria-hidden {...stylex.props(s.line, s.scaleRow)}>
            <span {...stylex.props(s.ringHint)}>{ringHint}</span>
            <span {...stylex.props(s.lane, s.scale)}>
              {axis.map((a) => (
                <span key={a.value} {...stylex.props(s.scaleLabel, s.pos(at(a.value)))}>
                  {a.label}
                </span>
              ))}
            </span>
          </div>
          <ul {...stylex.props(s.list)}>
            {rows.map((r) => {
              const on = !!r.attention
              const from = r.trail[0] ?? r.value
              const n = r.trail.length
              const body = (
                <>
                  <span {...stylex.props(s.who)}>
                    <span role="img" aria-label={r.ring.title ?? r.ring.label} title={r.ring.title ?? r.ring.label} {...stylex.props(s.ring)}>
                      <svg viewBox="0 0 30 30" width="30" height="30" aria-hidden {...stylex.props(s.ringSvg)}>
                        <circle cx="15" cy="15" r={R} fill="none" strokeWidth="2.5" {...stylex.props(s.ringTrack)} />
                        <circle
                          cx="15"
                          cy="15"
                          r={R}
                          fill="none"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          transform="rotate(-90 15 15)"
                          strokeDasharray={`${C * Math.min(1, Math.max(0, r.ring.value / (r.ring.max || 1)))} ${C}`}
                          {...stylex.props(on ? s.ringOn : s.ringOff)}
                        />
                      </svg>
                      <span aria-hidden {...stylex.props(s.ringNum)}>
                        {r.ring.label}
                      </span>
                    </span>
                    <span {...stylex.props(s.name, !on && s.quiet)}>{r.name}</span>
                    {r.sub ? (
                      <span {...stylex.props(s.sub, r.sub.quiet && s.subQuiet)}>
                        {r.sub.icon ? <HugeiconsIcon icon={r.sub.icon} size={13} strokeWidth={1.8} /> : null}
                        {r.sub.label}
                      </span>
                    ) : null}
                  </span>
                  <span aria-hidden {...stylex.props(s.lane, s.track)}>
                    <span {...stylex.props(s.base)} />
                    {axis.map((g) => (
                      <span key={g.value} {...stylex.props(s.grid, s.pos(at(g.value)))} />
                    ))}
                    {r.value < r.target ? <span {...stylex.props(s.short, s.pos(at(r.value)), s.between(at(r.value), at(r.target)))} /> : null}
                    <span
                      {...stylex.props(
                        s.tail,
                        on ? s.tailOn : s.tailOff,
                        s.pos(at(Math.min(from, r.value))),
                        s.between(at(Math.min(from, r.value)), at(r.value)),
                      )}
                    />
                    {r.trail.map((v, i) => (
                      <span
                        key={i}
                        {...stylex.props(s.dot, on ? s.crumbOn : s.crumbOff, s.place(at(v), `${4 + i * 0.6}px`, (0.25 + (i / n) * 0.55).toFixed(2)))}
                      />
                    ))}
                    <span {...stylex.props(s.tick, s.pos(at(r.target)))} />
                    <span {...stylex.props(s.dot, s.headDot, on ? s.headOn : s.headOff, s.place(at(r.value), "12px", "1"))} />
                  </span>
                  <span {...stylex.props(s.figs)}>
                    <span {...stylex.props(s.occ, !on && s.quiet)}>{r.valueLabel}</span>
                    <span {...stylex.props(s.gap)}>{r.gapLabel}</span>
                  </span>
                </>
              )
              return (
                <li key={r.id}>
                  {r.href ? (
                    <a href={r.href} {...stylex.props(s.line, s.row, s.rowLink)}>
                      {body}
                    </a>
                  ) : (
                    <div {...stylex.props(s.line, s.row)}>{body}</div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}

const TAIL_ON = "linear-gradient(to right, transparent, #1A8FDB)"
const TAIL_OFF = "linear-gradient(to right, transparent, #7CC3F2)"

const s = stylex.create({
  pos: (x: string) => ({ insetInlineStart: x }),
  between: (a: string, b: string) => ({ width: `calc(${b} - ${a})` }),
  place: (x: string, size: string, opacity: string) => ({ insetInlineStart: x, width: size, height: size, opacity }),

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
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, paddingTop: 16, paddingInline: 16, paddingBottom: 12 },
  titles: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 650, lineHeight: 1.3, color: "#1C1C1F" },
  subtitle: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#7A7A82" },
  pad: { display: "flex", flexDirection: "column", flexGrow: 1, paddingTop: 0, paddingInline: 16, paddingBottom: 16 },

  board: { display: "flex", flexDirection: "column", paddingInline: 8 },
  line: {
    display: "grid",
    alignItems: "center",
    columnGap: 16,
    paddingInline: 8,
    gridTemplateColumns: { default: "minmax(236px, 1fr) minmax(0, 2fr) 64px", [PHONE]: "minmax(0, 1fr) 64px" },
    gridTemplateAreas: { default: '"who lane figs"', [PHONE]: '"who figs" "lane lane"' },
  },
  scaleRow: { paddingBottom: 2, display: { default: "grid", [PHONE]: "none" } },
  scale: { position: "relative", height: 14 },
  ringHint: { gridArea: "who", fontSize: 11, color: "#7A7A82", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  scaleLabel: { position: "absolute", top: 0, transform: "translateX(-50%)", fontSize: 11, color: "#7A7A82", fontVariantNumeric: "tabular-nums" },
  list: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" },
  row: { rowGap: 6, paddingBlock: 5, borderRadius: 10, color: "inherit", textDecoration: "none" },
  rowLink: {
    backgroundColor: { default: null, ":hover": "#F7F7F8" },
    outline: { default: "none", ":focus-visible": "2px solid #1A8FDB" },
    outlineOffset: -2,
  },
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
  name: { gridArea: "name", alignSelf: "end", fontSize: 13, fontWeight: 600, color: "#1C1C1F", minWidth: 0, lineHeight: 1.3 },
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
  subQuiet: { color: "#7A7A82" },
  lane: { gridArea: "lane", display: "block" },

  track: { position: "relative", height: 22, marginInline: 6 },
  base: { position: "absolute", insetInline: 0, top: "50%", height: 2, marginTop: -1, borderRadius: 1, backgroundColor: "#EAF5FD" },
  grid: { position: "absolute", top: 6, bottom: 6, width: 1, backgroundColor: "#E3E3E6" },
  tail: { position: "absolute", top: "50%", height: 6, marginTop: -3, borderRadius: 999 },
  tailOn: { backgroundImage: TAIL_ON },
  tailOff: { backgroundImage: TAIL_OFF },
  short: { position: "absolute", top: "50%", height: 6, marginTop: -3, backgroundImage: HATCH },
  dot: { position: "absolute", top: "50%", borderRadius: "50%", transform: "translate(-50%, -50%)" },
  crumbOn: { backgroundColor: "#1A8FDB" },
  crumbOff: { backgroundColor: "#7CC3F2" },
  headDot: { borderWidth: 2, borderStyle: "solid", borderColor: "#FFFFFF", boxSizing: "content-box" },
  headOn: { backgroundColor: "#1A8FDB" },
  headOff: { backgroundColor: "#7CC3F2" },
  tick: { position: "absolute", top: 2, bottom: 2, width: 2, marginInlineStart: -1, borderRadius: 1, backgroundColor: "#1C1C1F" },

  figs: { gridArea: "figs", display: "flex", flexDirection: "column", alignItems: "flex-end", fontVariantNumeric: "tabular-nums" },
  occ: { fontSize: 14, fontWeight: 600, color: "#1C1C1F" },
  gap: { fontSize: 12, color: "#7A7A82" },

  key: {
    display: { default: "flex", [PHONE]: "none" },
    alignItems: "center",
    gap: 12,
    fontSize: 11,
    color: "#7A7A82",
    whiteSpace: "nowrap",
  },
  keyItem: { display: "inline-flex", alignItems: "center", gap: 5 },
  swTail: { width: 18, height: 6, borderRadius: 999, backgroundImage: TAIL_ON },
  swHead: { width: 9, height: 9, borderRadius: "50%", backgroundColor: "#1A8FDB" },
  swShort: { width: 14, height: 6, backgroundImage: HATCH },
  swTick: { width: 2, height: 12, borderRadius: 1, backgroundColor: "#1C1C1F" },
})
