"use client"

import { useId } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon, Key01Icon, Shield01Icon } from "@hugeicons/core-free-icons"

import type { AlertBoardItem, AlertBoardProps, AlertFact, AlertPicture } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const MOTION = "@media (prefers-reduced-motion: reduce)"
const BLUR = "blur(18px) saturate(160%)"
/** Fine white grain, so the glass reads as material rather than a flat gradient. */
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0.07 0 0 0 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

/** A React id made safe for `url(#…)` references in SVG. */
const svgId = (id: string) => id.replace(/[^a-zA-Z0-9_-]/g, "")

/**
 * Each alert is said by a picture, not a sentence: blocked traffic by the hour, the card's
 * timeline to the failed reload, a success rate falling, numbers held on an approval track,
 * a key past its rotation age. The full sentence is read out with the title and lives wherever the item opens.
 */
export function AlertBoard({
  title,
  subtitle,
  countLabel,
  items,
  tilesLabel = "Also open",
  emptyLabel = "Nothing needs you right now.",
  onOpen,
  onAction,
}: AlertBoardProps) {
  const headingId = `${useId()}-h`
  const urgent = items.filter((a) => a.level === "high")
  const rest = items.filter((a) => a.level !== "high")
  return (
    <section aria-labelledby={headingId} {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 id={headingId} {...stylex.props(s.title)}>
            {title}
          </h2>
          <p {...stylex.props(s.sub)}>{countLabel ? `${subtitle} · ${items.length} ${countLabel}` : subtitle}</p>
        </div>
      </header>
      {items.length === 0 ? (
        <p {...stylex.props(s.empty)}>{emptyLabel}</p>
      ) : (
        <div {...stylex.props(s.body)}>
          {urgent.length > 0 && (
            <ul {...stylex.props(s.stack)}>
              {urgent.map((a, i) => (
                <li key={a.id} {...stylex.props(s.urgentRow)}>
                  <div {...stylex.props(s.capsule, i === 0 ? s.tintLead : s.tintNext)}>
                    <button type="button" onClick={() => onOpen?.(a.id)} aria-label={`${a.title}. ${a.detail}`} {...stylex.props(s.hit, s.focus)} />
                    <span {...stylex.props(s.capHead)}>
                      <span {...stylex.props(s.capTitle)}>{a.title}</span>
                      <button type="button" onClick={() => onAction?.(a.id)} {...stylex.props(s.button, s.act, s.focus)}>
                        {a.action}
                        <span aria-hidden {...stylex.props(s.actDisc)}>
                          <HugeiconsIcon icon={ArrowUpRight01Icon} size={12} strokeWidth={1.6} aria-hidden />
                        </span>
                      </button>
                    </span>
                    <span aria-hidden {...stylex.props(s.band, a.picture?.kind === "timeline" && s.bandCard)}>
                      <Band item={a} />
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {rest.length > 0 && (
            <ul {...stylex.props(s.tiles)} aria-label={`${tilesLabel}: ${rest.length}`}>
              {rest.map((a) => (
                <li key={a.id} {...stylex.props(s.tile)}>
                  <button type="button" onClick={() => onOpen?.(a.id)} aria-label={`${a.title}. ${a.detail}`} {...stylex.props(s.hit, s.focus)} />
                  <span aria-hidden {...stylex.props(s.tileViz)}>
                    {a.picture && <TileViz viz={a.picture} />}
                  </span>
                  <span {...stylex.props(s.tileFoot)}>
                    <span {...stylex.props(s.tileTitle)}>{a.short ?? a.title}</span>
                    <button type="button" onClick={() => onAction?.(a.id)} aria-label={a.action} title={a.action} {...stylex.props(s.button, s.tileGo, s.focus)}>
                      <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} strokeWidth={1.6} aria-hidden />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  )
}

/** A wide band's picture: the shield wall beside its two facts, or the card beside its days. Any other kind leaves the band empty. */
function Band({ item }: { item: AlertBoardItem }) {
  const viz = item.picture
  if (viz?.kind === "hourly" && item.facts) return <Shield viz={viz} facts={item.facts} />
  if (viz?.kind === "timeline") return <CardDays viz={viz} />
  return null
}

/**
 * The block as a wall: traffic from each range streams in as message pills and stops at the
 * shield. Each lane's density follows the per-slot counts; nothing passes the wall.
 */
function Shield({ viz, facts }: { viz: Extract<AlertPicture, { kind: "hourly" }>; facts: [AlertFact, AlertFact] }) {
  // A floor above zero, so an all-zero series still draws one pill per slot instead of none.
  const max = Math.max(1e-9, ...viz.values)
  return (
    <>
      <span {...stylex.props(s.fact)}>
        <span {...stylex.props(s.factLabel)}>{facts[0].label}</span>
        <span {...stylex.props(s.factValue)}>{facts[0].value}</span>
      </span>
      <span {...stylex.props(s.field)}>
        <span {...stylex.props(s.lanes)}>
          {viz.lanes.map((lane, li) => (
            <span key={`${lane}-${li}`} {...stylex.props(s.lane)}>
              <span {...stylex.props(s.laneTag)}>{lane}</span>
              <span {...stylex.props(s.flowWin)}>
                <span {...stylex.props(s.flow, li === 1 && s.flowSlow)}>
                  {[0, 1].map((copy) => (
                    <span key={copy} {...stylex.props(s.flowHalf)}>
                      {viz.values.map((v, i) => {
                        const n = Math.max(1, Math.round((v / max) * (li === 0 ? 3 : 2)))
                        return (
                          <span key={i} {...stylex.props(s.burst)}>
                            {Array.from({ length: n }, (_, k) => (
                              <span key={k} {...stylex.props(s.pill, (i + k + li) % 3 === 0 && s.pillDim)} />
                            ))}
                          </span>
                        )
                      })}
                    </span>
                  ))}
                </span>
              </span>
            </span>
          ))}
        </span>
        <span {...stylex.props(s.wall)}>
          <span {...stylex.props(s.wallBadge)}>
            <HugeiconsIcon icon={Shield01Icon} size={13} strokeWidth={1.6} aria-hidden />
          </span>
        </span>
      </span>
      <span {...stylex.props(s.fact, s.factEnd)}>
        <span {...stylex.props(s.factLabel)}>{facts[1].label}</span>
        <span {...stylex.props(s.factValue)}>{facts[1].value}</span>
      </span>
    </>
  )
}

/** The card itself beside a strip of days: one cell a day from today, cut where the card expires. */
function CardDays({ viz }: { viz: Extract<AlertPicture, { kind: "timeline" }> }) {
  const metal = `chip-metal-${svgId(useId())}`
  const last = viz.stops.length > 0 ? Math.max(0, viz.stops[viz.stops.length - 1].day) : 0
  const end = viz.stops.find((x) => x.state === "end")?.day ?? last
  const stopAt = new Map(viz.stops.map((x) => [x.day, x.state]))
  return (
    <span {...stylex.props(s.cardRow)}>
      {/* A real card in small: graphite stock with a light sweep, EMV chip, contactless mark, network name. */}
      <span {...stylex.props(s.minicard)}>
        <span {...stylex.props(s.cardTop)}>
          <svg viewBox="0 0 20 15" {...stylex.props(s.chip)}>
            <defs>
              <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#F3EFE4" />
                <stop offset="0.5" stopColor="#CFC8B6" />
                <stop offset="1" stopColor="#E6E0D0" />
              </linearGradient>
            </defs>
            <rect x="0.5" y="0.5" width="19" height="14" rx="3" fill={`url(#${metal})`} />
            <path d="M0.5 5H6.5V10H0.5M19.5 5H13.5V10H19.5M6.5 7.5H13.5M10 0.5V5M10 10V14.5M6.5 5Q10 3.5 13.5 5M6.5 10Q10 11.5 13.5 10" fill="none" stroke="#A9A190" strokeWidth="0.7" />
          </svg>
          <svg viewBox="0 0 12 14" {...stylex.props(s.wave)}>
            <path d="M2 4.5Q4 7 2 9.5M5 3Q8 7 5 11M8 1.5Q12 7 8 12.5" fill="none" stroke="rgba(255, 255, 255, 0.7)" strokeWidth="1.1" strokeLinecap="round" />
          </svg>
        </span>
        <span {...stylex.props(s.pan)}>
          <span {...stylex.props(s.panLead)}>•••• •••• </span>•••• {viz.card.last4}
        </span>
        <span {...stylex.props(s.cardFoot)}>
          <span {...stylex.props(s.exp)}>
            <span {...stylex.props(s.expLabel)}>Valid thru</span>
            <span {...stylex.props(s.expValue)}>{viz.card.expires}</span>
          </span>
          <span {...stylex.props(s.network)}>{viz.card.network ?? "VISA"}</span>
        </span>
      </span>
      <span {...stylex.props(s.days)}>
        <span {...stylex.props(s.cells, s.cols(last + 1))}>
          {Array.from({ length: last + 1 }, (_, d) => {
            const st = stopAt.get(d)
            return (
              <span key={d} {...stylex.props(s.slot)}>
                <span
                  {...stylex.props(
                    s.cell,
                    d > end && s.cellAfter,
                    st === "now" && s.cellNow,
                    st === "ok" && s.cellReload,
                    st === "end" && s.cellEnd,
                    st === "fail" && s.cellFail,
                  )}
                />
              </span>
            )
          })}
        </span>
        <span {...stylex.props(s.stopLabels, s.cols(last + 1))}>
          {/* Labels sit on the same day columns as the cells. Today is the card itself; the last two end at their cell. */}
          {viz.stops
            .filter((x) => x.state !== "now")
            .map((x, i) => (
              <span key={`${x.date}-${i}`} {...stylex.props(s.stopLabel, s.col(Math.max(0, x.day) + 1), x.state !== "ok" && s.labelEnd, x.state === "end" && s.labelCut)}>
                <span {...stylex.props(s.stopDate)}>{x.date}</span>
                <span {...stylex.props(s.stopName)}>{x.label}</span>
              </span>
            ))}
        </span>
      </span>
    </span>
  )
}

/** One month's arc on a ring of `of` months, starting at 12 o'clock, with a small gap either side. */
function arc(cx: number, cy: number, r: number, i: number, of: number) {
  const step = (Math.PI * 2) / of
  const gap = 0.16
  const a0 = -Math.PI / 2 + i * step + gap
  const a1 = -Math.PI / 2 + (i + 1) * step - gap
  const p = (a: number) => `${(cx + r * Math.cos(a)).toFixed(2)} ${(cy + r * Math.sin(a)).toFixed(2)}`
  return `M ${p(a0)} A ${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)}`
}

/** Where an arc of `n` months from 12 o'clock on a ring of `of` ends. */
function lapEnd(cx: number, cy: number, r: number, n: number, of: number): [number, number] {
  const a = -Math.PI / 2 + (n / of) * Math.PI * 2
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
}
/** An unbroken arc of `n` months from 12 o'clock. */
function lap(cx: number, cy: number, r: number, n: number, of: number) {
  const [x, y] = lapEnd(cx, cy, r, n, of)
  return `M ${cx} ${cy - r} A ${r} ${r} 0 ${n / of > 0.5 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}`
}

/** A nano SIM: pale plastic with a cut corner and a metal contact pad. */
function Sim({ body, metal }: { body: string; metal: string }) {
  return (
    <svg viewBox="0 0 16 20" {...stylex.props(s.sim)}>
      {/* Body: white plastic, a darker rim and a lit top edge for thickness. */}
      <path d="M2 0.5H11L15.5 5V18A1.5 1.5 0 0 1 14 19.5H2A1.5 1.5 0 0 1 0.5 18V2A1.5 1.5 0 0 1 2 0.5Z" fill={`url(#${body})`} stroke="#A8A7A0" strokeWidth="0.8" />
      <path d="M2.2 1.4H10.6" stroke="#FFFFFF" strokeWidth="0.8" strokeLinecap="round" />
      {/* Contact pad: brushed metal with six contacts cut into it. */}
      <rect x="3" y="6" width="10" height="10.5" rx="1.8" fill={`url(#${metal})`} stroke="#8C8B84" strokeWidth="0.5" />
      <path d="M3 9.5H6.4V13H3M13 9.5H9.6V13H13M6.4 11.25H9.6M8 6V9.5M8 13V16.5" fill="none" stroke="#6B6A64" strokeWidth="0.55" />
    </svg>
  )
}

/** The small objects on the compact tiles. The wide-band kinds (hourly, timeline) draw nothing here. */
function TileViz({ viz }: { viz: AlertPicture }) {
  const uid = svgId(useId())
  if (viz.kind === "drop") {
    // A hundred messages: delivered, lost since last week (outlined), and already failing before.
    return (
      <>
        <span {...stylex.props(s.big)}>
          <span {...stylex.props(s.bigFigure)}>{viz.to}</span>
          <span {...stylex.props(s.bigUnit)}>%</span>
          <span {...stylex.props(s.bigNote)}>
            was {viz.from}% {viz.fromLabel}
          </span>
        </span>
        <span {...stylex.props(s.waffle)}>
          {Array.from({ length: 100 }, (_, i) => (
            <span key={i} {...stylex.props(s.sq, i < viz.to ? s.sqOk : i < viz.from ? s.sqLost : s.sqOff)} />
          ))}
        </span>
      </>
    )
  }
  if (viz.kind === "steps") {
    const body = `sim-body-${uid}`
    const metal = `sim-metal-${uid}`
    const n = Math.max(1, viz.steps.length)
    // The held numbers as SIM cards parked at the review gate.
    return (
      <>
        <span {...stylex.props(s.big)}>
          <span {...stylex.props(s.bigFigure)}>{viz.count}</span>
          <span {...stylex.props(s.bigNote)}>{viz.unit}</span>
        </span>
        {/* One grid for the marks and one for the names, so all the names share a baseline. */}
        <span {...stylex.props(s.rail)}>
          <span {...stylex.props(s.railLine)} />
          <span {...stylex.props(s.railRow, s.cols(n))}>
            {viz.steps.map((label, i) => (
              <span key={`${label}-${i}`} {...stylex.props(s.railCell, i === 0 && s.railStart, i === viz.steps.length - 1 && s.railEnd)}>
                {i === viz.current ? (
                  <span {...stylex.props(s.sims)}>
                    <svg width="0" height="0" aria-hidden {...stylex.props(s.defs)}>
                      <defs>
                        <linearGradient id={body} x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0" stopColor="#FFFFFF" />
                          <stop offset="1" stopColor="#E2E1DA" />
                        </linearGradient>
                        <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0" stopColor="#F2F1EC" />
                          <stop offset="0.45" stopColor="#B9B7AE" />
                          <stop offset="0.7" stopColor="#DCDAD2" />
                          <stop offset="1" stopColor="#A8A7A0" />
                        </linearGradient>
                      </defs>
                    </svg>
                    {Array.from({ length: Math.max(0, viz.count) }, (_, k) => (
                      <Sim key={k} body={body} metal={metal} />
                    ))}
                  </span>
                ) : i > viz.current ? (
                  <span {...stylex.props(s.gate)} />
                ) : (
                  <span {...stylex.props(s.stationDot)} />
                )}
              </span>
            ))}
          </span>
          <span {...stylex.props(s.railRow, s.cols(n))}>
            {viz.steps.map((label, i) => (
              <span key={`${label}-${i}`} {...stylex.props(s.railCell, i === 0 && s.railStart, i === viz.steps.length - 1 && s.railEnd, s.stepName, i === viz.current && s.stepNameNow)}>
                {label}
              </span>
            ))}
          </span>
        </span>
      </>
    )
  }
  if (viz.kind === "age") {
    const of = Math.max(1, viz.limit)
    // The overdue lap stays under one full ring, so its end dot never lands back on the notch.
    const over = Math.min(Math.max(0, viz.value - viz.limit), of * 0.999)
    const [x, y] = lapEnd(32, 32, 25, over, of)
    return (
      <span {...stylex.props(s.ageRow)}>
        {/* A year is one full ring of months; the months past rotation start a second, violet lap. */}
        <span {...stylex.props(s.ringBox)}>
          <svg viewBox="0 0 64 64" aria-hidden {...stylex.props(s.rings)}>
            {/* The year: one ring of months, a soft fill inside, a notch at 12 where rotation is due. */}
            <circle cx="32" cy="32" r="15" fill="#F0EFEA" />
            {Array.from({ length: Math.max(0, viz.limit) }, (_, i) => (
              <path key={i} d={arc(32, 32, 20, i, of)} fill="none" stroke="#C9C8C0" strokeWidth="2.5" strokeLinecap="round" />
            ))}
            {/* The notch at 12, in the ring's own gap. */}
            <line x1="32" y1="10" x2="32" y2="14" stroke="#8C8B84" strokeWidth="1.5" strokeLinecap="round" />
            {/* The overdue time as one continuous lap past the notch. */}
            <path d={lap(32, 32, 25, over, of)} fill="none" stroke="#A673EE" strokeWidth="2.5" strokeLinecap="round" />
            {/* Today: one crisp dot, cut from the tile by a thin white edge. */}
            <circle cx={x} cy={y} r="3.25" fill="#A673EE" stroke="#FFFFFF" strokeWidth="1.5" />
          </svg>
          <span aria-hidden {...stylex.props(s.ringKey)}>
            <HugeiconsIcon icon={Key01Icon} size={14} strokeWidth={1.6} aria-hidden />
          </span>
        </span>
        <span {...stylex.props(s.ageText)}>
          <span {...stylex.props(s.big)}>
            <span {...stylex.props(s.bigFigure)}>{viz.value}</span>
            <span {...stylex.props(s.bigNote)}>{viz.unit}</span>
          </span>
          {/* The key reads the picture: the notch is the rotation age, the violet lap is the overdue time. */}
          <span {...stylex.props(s.ageKey)}>
            <span {...stylex.props(s.keyNotch)} />
            {viz.limitLabel}
          </span>
          <span {...stylex.props(s.ageKey)}>
            <span {...stylex.props(s.keyDash)} />
            {viz.overdueLabel ?? `${viz.value - viz.limit} months overdue`}
          </span>
        </span>
      </span>
    )
  }
  return null
}

const drift = stylex.keyframes({ from: { transform: "translateX(-50%)" }, to: { transform: "translateX(0)" } })

const s = stylex.create({
  // A frameless card: no fill, blur or rim; the content sits on the page.
  card: {
    position: "relative",
    boxSizing: "border-box",
    minWidth: 0,
    height: "100%",
    display: "flex",
    flexDirection: "column",
    gap: 14,
    paddingBlock: { default: 18, [PHONE]: 0 },
    paddingInline: { default: 4, [PHONE]: 0 },
    borderRadius: 22,
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minHeight: 38 },
  titles: { display: "grid", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.005em", color: "#0E0E0C" },
  sub: { margin: 0, fontSize: 13, color: "#6B6A64", lineHeight: 1.4 },
  // Buttons take the board's type and color, as a page reset would give them.
  button: { fontFamily: "inherit", fontStyle: "inherit", lineHeight: "inherit", fontFeatureSettings: "inherit", color: "inherit" },
  focus: {
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: 2,
    outlineColor: "#A673EE",
    outlineOffset: 2,
  },
  body: { display: "grid", gap: { default: 10, [PHONE]: 14 }, marginTop: -4 },
  stack: { display: "grid", gap: 8, margin: 0, padding: 0, listStyle: "none" },
  urgentRow: { position: "relative", display: "grid" },
  // Deep tinted glass with soft color blooms and a fine grain.
  capsule: {
    position: "relative",
    boxSizing: "border-box",
    display: "grid",
    alignContent: "space-between",
    gap: 10,
    minWidth: 0,
    paddingTop: 12,
    paddingBottom: 6,
    paddingInline: 6,
    borderRadius: 28,
    overflow: "hidden",
    backdropFilter: BLUR,
    WebkitBackdropFilter: BLUR,
    color: "#FFFFFF",
    // The rim: a light-only gradient hairline that catches light top left, instead of a solid border.
    "::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      boxSizing: "border-box",
      borderRadius: "inherit",
      padding: 1,
      backgroundImage: "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.45) 35%, rgba(255, 255, 255, 0.12) 60%, rgba(255, 255, 255, 0.5) 100%)",
      WebkitMaskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
      WebkitMaskClip: "content-box, border-box",
      WebkitMaskOrigin: "content-box, border-box",
      WebkitMaskComposite: "xor",
      maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
      maskClip: "content-box, border-box",
      maskOrigin: "content-box, border-box",
      maskComposite: "exclude",
      pointerEvents: "none",
    },
  },
  tintLead: {
    backgroundColor: "#A3387F",
    backgroundImage: `${GRAIN}, linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0) 30%), radial-gradient(55% 95% at 8% 0%, rgba(236, 118, 190, 0.95) 0%, rgba(236, 118, 190, 0) 70%), radial-gradient(70% 140% at 105% 115%, rgba(120, 72, 184, 0.7) 0%, rgba(120, 72, 184, 0) 70%), radial-gradient(45% 80% at 55% 35%, rgba(214, 72, 160, 0.85) 0%, rgba(214, 72, 160, 0) 70%)`,
  },
  tintNext: {
    backgroundColor: "#6F746F",
    backgroundImage: `${GRAIN}, linear-gradient(180deg, rgba(255, 255, 255, 0.14) 0%, rgba(255, 255, 255, 0) 30%), radial-gradient(60% 90% at 10% 0%, rgba(168, 174, 164, 0.9) 0%, rgba(176, 182, 172, 0) 70%), radial-gradient(50% 110% at 95% 100%, rgba(170, 128, 112, 0.75) 0%, rgba(170, 128, 112, 0) 70%), radial-gradient(45% 80% at 55% 60%, rgba(120, 128, 140, 0.8) 0%, rgba(120, 128, 140, 0) 70%)`,
  },
  // The whole item opens its detail; the action buttons sit above it.
  hit: {
    position: "absolute",
    inset: 0,
    zIndex: 0,
    borderWidth: 0,
    borderRadius: "inherit",
    backgroundColor: "transparent",
    cursor: "pointer",
  },
  capHead: { position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, paddingLeft: 12, pointerEvents: "none" },
  // The action rides in the capsule's corner: a frosted pill, so the picture keeps the width.
  act: {
    pointerEvents: "auto",
    flexShrink: 0,
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    height: { default: 28, [PHONE]: 36 },
    // 10px from the capsule's top and right edge, so it sits off the curve instead of in it.
    marginTop: { default: -2, [PHONE]: 0 },
    marginBottom: { default: -6, [PHONE]: -4 },
    marginRight: 4,
    paddingLeft: 14,
    paddingRight: 4,
    borderWidth: 0,
    borderStyle: "none",
    borderRadius: 999,
    cursor: "pointer",
    fontSize: 12,
    fontWeight: 500,
    whiteSpace: "nowrap",
    color: "#0E0E0C",
    backgroundColor: { default: "rgba(255, 255, 255, 0.9)", ":hover": "#FFFFFF" },
  },
  actDisc: {
    display: "grid",
    placeItems: "center",
    width: { default: 22, [PHONE]: 28 },
    height: { default: 22, [PHONE]: 28 },
    borderRadius: 999,
    backgroundImage: "linear-gradient(180deg, #FFD0E8 0%, #F48ACB 60%, #DC8BE6 100%)",
  },
  capTitle: { position: "relative", minWidth: 0, fontSize: 14, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.005em", pointerEvents: "none" },
  // The inner band: a lighter frosted strip holding the picture.
  band: {
    position: "relative",
    display: "grid",
    gridTemplateColumns: "auto 1fr auto",
    alignItems: "end",
    gap: 12,
    paddingBlock: 5,
    paddingInline: 14,
    borderRadius: 22,
    backgroundImage: "linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
    pointerEvents: "none",
  },
  fact: { display: "grid", gap: 2 },
  factEnd: { justifyItems: "end" },
  factLabel: { fontSize: 11, color: "rgba(255, 255, 255, 0.72)" },
  factValue: { fontFamily: '"Doto", ui-monospace, Menlo, monospace', fontWeight: 900, fontSize: 23, lineHeight: 1, letterSpacing: "-0.01em", color: "#FFFFFF" },
  // The wall: lanes of message pills drifting into a white shield bar.
  field: { position: "relative", display: "grid", gridTemplateColumns: "minmax(0, 1fr) auto", alignItems: "stretch", alignSelf: "stretch", gap: 0, minWidth: 0 },
  lanes: { display: "grid", alignContent: "center", gap: 5, minWidth: 0 },
  lane: { display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)", alignItems: "center", gap: 6, minWidth: 0 },
  laneTag: { fontSize: 10, color: "rgba(255, 255, 255, 0.8)", fontVariantNumeric: "tabular-nums" },
  flowWin: {
    overflow: "hidden",
    minWidth: 0,
    maskImage: "linear-gradient(90deg, transparent 0%, #000 18%, #000 82%, rgba(0, 0, 0, 0.25) 100%)",
    WebkitMaskImage: "linear-gradient(90deg, transparent 0%, #000 18%, #000 82%, rgba(0, 0, 0, 0.25) 100%)",
  },
  flow: {
    display: "flex",
    width: "max-content",
    animationName: { default: drift, [MOTION]: "none" },
    animationDuration: "14s",
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
  },
  flowSlow: { animationDuration: "19s" },
  flowHalf: { display: "flex", alignItems: "center", gap: 5, paddingRight: 5 },
  burst: { display: "flex", gap: 2 },
  pill: { width: 9, height: 6, borderRadius: 3, backgroundColor: "rgba(255, 255, 255, 0.92)" },
  pillDim: { backgroundColor: "rgba(255, 255, 255, 0.5)" },
  wall: { position: "relative", width: 5, marginLeft: 2, borderRadius: 3, backgroundImage: "linear-gradient(180deg, rgba(255, 255, 255, 0.5) 0%, #FFFFFF 50%, rgba(255, 255, 255, 0.5) 100%)" },
  wallBadge: { position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", display: "grid", placeItems: "center", width: 24, height: 24, borderRadius: 999, backgroundColor: "#FFFFFF", color: "#A3387F" },
  // The card band keeps one even 10px inset all round, and the card's corner is concentric with the band's.
  bandCard: { paddingBlock: 10, paddingInline: 10 },
  // The card and its days.
  cardRow: { gridColumn: "1 / -1", display: "grid", gridTemplateColumns: { default: "108px minmax(0, 1fr)", [PHONE]: "84px minmax(0, 1fr)" }, alignItems: "center", gap: { default: 16, [PHONE]: 12 } },
  minicard: {
    position: "relative",
    boxSizing: "border-box",
    display: "grid",
    gridTemplateRows: "auto 1fr auto",
    alignContent: "space-between",
    aspectRatio: "1.586",
    paddingBlock: 8,
    paddingInline: 9,
    borderRadius: 12,
    overflow: "hidden",
    // Graphite stock, a soft diagonal light sweep and a faint violet corner, like light on a real card.
    backgroundColor: "#3A3B37",
    backgroundImage:
      "linear-gradient(115deg, rgba(255, 255, 255, 0) 30%, rgba(255, 255, 255, 0.16) 46%, rgba(255, 255, 255, 0) 62%), radial-gradient(120% 90% at 100% 100%, rgba(166, 115, 238, 0.22) 0%, rgba(166, 115, 238, 0) 60%), linear-gradient(160deg, #55564F 0%, #3A3B37 55%, #2F302C 100%)",
    color: "#FFFFFF",
  },
  cardTop: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  chip: { width: 18, height: 13.5, display: "block" },
  wave: { width: 9, height: 11, display: "block" },
  pan: { alignSelf: "center", fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace', fontSize: 7.5, letterSpacing: "0.04em", whiteSpace: "nowrap", color: "rgba(255, 255, 255, 0.9)" },
  panLead: { display: { default: "inline", [PHONE]: "none" } },
  cardFoot: { display: "flex", alignItems: "flex-end", justifyContent: "space-between" },
  exp: { display: "grid", gap: 1, lineHeight: 1 },
  expValue: { fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace', fontWeight: 500, fontSize: 9.5, letterSpacing: "0.04em" },
  expLabel: { fontWeight: 400, fontSize: 6, letterSpacing: "0.06em", textTransform: "uppercase", color: "rgba(255, 255, 255, 0.6)" },
  network: { fontStyle: "italic", fontWeight: 800, fontSize: 11, lineHeight: 1, letterSpacing: "0.02em", color: "#FFFFFF" },
  days: { display: "grid", alignContent: "center", gap: 8, minWidth: 0 },
  cells: { display: "grid", alignItems: "center", height: 22 },
  cols: (n: number) => ({ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }),
  col: (n: number) => ({ gridColumn: `${n}` }),
  slot: { display: "grid", placeItems: "center", height: "100%" },
  cell: { boxSizing: "border-box", width: "min(10px, 70%)", height: 10, borderRadius: 3, backgroundColor: "rgba(255, 255, 255, 0.38)" },
  cellAfter: { backgroundColor: "transparent", borderWidth: 1, borderStyle: "dashed", borderColor: "rgba(255, 255, 255, 0.55)", boxSizing: "border-box" },
  cellNow: { backgroundColor: "#FFFFFF", height: 14 },
  cellReload: { height: 22, backgroundColor: "transparent", backgroundImage: "linear-gradient(180deg, #FFD0E8 0%, #F48ACB 55%, #B98AF7 100%)" },
  cellEnd: { width: 4, height: 22, borderRadius: 2, backgroundColor: "#FFFFFF" },
  cellFail: { height: 14, borderWidth: 1.5, borderStyle: "dashed", borderColor: "#FFFFFF", backgroundColor: "transparent", boxSizing: "border-box" },
  stopLabels: { display: "grid" },
  // A zero-width anchor on the cell's center: the text centers on it, or ends on it.
  stopLabel: { justifySelf: "center", width: 0, display: "flex", flexDirection: "column", alignItems: "center", whiteSpace: "nowrap" },
  labelEnd: { alignItems: "flex-end", transform: "translateX(5px)" },
  labelCut: { transform: "translateX(2px)" },
  stopDate: { fontFamily: '"Doto", ui-monospace, Menlo, monospace', fontWeight: 900, fontSize: 14, lineHeight: 1.1, color: "#FFFFFF" },
  stopName: { fontSize: 10, color: "rgba(255, 255, 255, 0.75)" },
  // The compact tiles under the urgent capsules.
  tiles: {
    display: { default: "grid", [PHONE]: "flex" },
    gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
    gap: 8,
    listStyle: "none",
    overflowX: { default: "visible", [PHONE]: "auto" },
    scrollSnapType: { default: "none", [PHONE]: "x mandatory" },
    scrollbarWidth: "none",
    marginBlock: 0,
    marginInline: { default: 0, [PHONE]: -16 },
    paddingBlock: 0,
    paddingInline: { default: 0, [PHONE]: 16 },
    scrollPaddingInline: { default: 0, [PHONE]: 16 },
  },
  tile: {
    position: "relative",
    boxSizing: "border-box",
    display: "grid",
    gridTemplateRows: "1fr auto",
    gap: 10,
    minWidth: 0,
    flexShrink: 0,
    width: { default: "auto", [PHONE]: 196 },
    paddingTop: 12,
    paddingBottom: 8,
    paddingLeft: 14,
    paddingRight: 8,
    borderRadius: 24,
    scrollSnapAlign: "start",
    backgroundImage: "linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0.6) 100%)",
    backdropFilter: BLUR,
    WebkitBackdropFilter: BLUR,
  },
  tileViz: { position: "relative", display: "grid", alignContent: "start", gap: 8, paddingRight: 6, pointerEvents: "none" },
  tileFoot: { position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, pointerEvents: "none" },
  tileTitle: { fontSize: 12, fontWeight: 500, lineHeight: 1.25, minWidth: 0 },
  tileGo: {
    pointerEvents: "auto",
    flexShrink: 0,
    boxSizing: "border-box",
    display: "grid",
    placeItems: "center",
    width: 32,
    height: 32,
    borderWidth: 0,
    borderStyle: "none",
    borderRadius: 999,
    cursor: "pointer",
    color: "#0E0E0C",
    // Quiet on the tiles: pink stays with the urgent actions above.
    backgroundColor: { default: "#F0EFEA", ":hover": "#E7E6E0" },
  },
  // The big figure: dot-matrix digits with a sans unit and note on the same baseline.
  big: { display: "flex", alignItems: "baseline", gap: 4, fontSize: 26, lineHeight: 1, color: "#0E0E0C" },
  bigFigure: { fontFamily: '"Doto", ui-monospace, Menlo, monospace', fontWeight: 900 },
  bigUnit: { fontWeight: 400, fontSize: 15, color: "#6B6A64", marginLeft: -2 },
  bigNote: { whiteSpace: "nowrap", fontWeight: 400, fontSize: 11, letterSpacing: 0, color: "#6B6A64", marginLeft: 4 },
  // A hundred squares, one per percent of messages.
  waffle: { display: "grid", gridTemplateColumns: "repeat(25, minmax(0, 1fr))", gap: 2 },
  sq: { aspectRatio: "1", borderRadius: 1.5 },
  sqOk: { backgroundColor: "#C9C8C0" },
  sqLost: { backgroundColor: "transparent", outlineWidth: 1, outlineStyle: "solid", outlineColor: "#B98AF7", outlineOffset: -1 },
  sqOff: { backgroundColor: "#E2E1DA" },
  // SIM cards parked at the review station, a closed gate before approval.
  rail: { position: "relative", display: "grid", gap: 6 },
  railLine: { position: "absolute", left: 4, right: 4, top: 11, height: 2, borderRadius: 2, backgroundImage: "repeating-linear-gradient(90deg, #C9C8C0 0 4px, transparent 4px 7px)" },
  railRow: { position: "relative", display: "grid", alignItems: "center" },
  railCell: { justifySelf: "center", display: "grid", placeItems: "center", minHeight: 0 },
  railStart: { justifySelf: "start" },
  railEnd: { justifySelf: "end" },
  stationDot: { width: 10, height: 10, borderRadius: 999, backgroundColor: "#8C8B84" },
  gate: { width: 4, height: 20, borderRadius: 2, backgroundColor: "#C9C8C0" },
  // The held numbers as nano SIMs side by side on a patch that breaks the line.
  sims: { display: "flex", gap: 3, height: 24, alignItems: "center", paddingInline: 4, backgroundColor: "#FBFBF9" },
  sim: { width: 16, height: 20, display: "block", overflow: "visible" },
  defs: { position: "absolute", width: 0, height: 0 },
  stepName: { fontSize: 10, lineHeight: 1.2, color: "#6B6A64", whiteSpace: "nowrap" },
  stepNameNow: { color: "#0E0E0C" },
  // Growth rings for the age.
  ageRow: { display: "grid", gridTemplateColumns: "60px minmax(0, 1fr)", alignItems: "center", gap: 14, paddingTop: 2 },
  ringBox: { position: "relative", width: 60, height: 60 },
  rings: { width: 60, height: 60, display: "block", overflow: "visible" },
  ringKey: { position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "#6B6A64" },
  ageText: { display: "grid", gap: 4 },
  ageKey: { whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: "#6B6A64" },
  keyDash: { width: 12, height: 2.5, borderRadius: 2, backgroundColor: "#A673EE" },
  keyNotch: { width: 12, display: "grid", placeItems: "center", height: 8, backgroundImage: "linear-gradient(#8C8B84, #8C8B84)", backgroundSize: "1.5px 8px", backgroundRepeat: "no-repeat", backgroundPosition: "center" },
  empty: { margin: 0, fontSize: 14, color: "#6B6A64" },
})
