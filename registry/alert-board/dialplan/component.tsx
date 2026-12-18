"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  ArrowRight01Icon,
  Clock01Icon,
  InformationCircleIcon,
  Mail01Icon,
  MoreHorizontalIcon,
} from "@hugeicons/core-free-icons"
import { useEffect, useId, useRef, useState } from "react"
import type { AlertBoardItem, AlertBoardProps, AlertPicture } from "../_contract"

const PHONE = "@media (max-width: 860px)"

type Pic = Extract<AlertPicture, { kind: "weeks" | "bars" | "dots" | "meter" | "card" | "versions" }>
const DRAWN = new Set(["weeks", "bars", "dots", "meter", "card", "versions"])

/** The stake the card leads with: its own, or the first fact. */
function stakeOf(it: AlertBoardItem) {
  if (it.stake) return it.stake
  if (it.facts) return { value: it.facts[0].value, caption: it.facts[0].label.toLowerCase() }
  return undefined
}

/**
 * Each item's picture. Its own when this look draws it; otherwise read from the item as the
 * source does: two dates in the detail make a version timeline, a percentage stake a half-ring,
 * any other stake one dot per thing counted.
 */
function pictureOf(it: AlertBoardItem): Pic {
  if (it.picture && DRAWN.has(it.picture.kind)) return it.picture as Pic
  const years = [...it.detail.matchAll(/\b(20\d\d)-\d\d-\d\d\b/g)].map((m) => m[1])
  if (years.length >= 2) return { kind: "versions", from: years[0], to: years[1] }
  const v = stakeOf(it)?.value ?? ""
  if (v.endsWith("%")) return { kind: "meter", pct: parseFloat(v) }
  return { kind: "dots", n: Number(v.replace(/[^\d]/g, "")) || 0 }
}

/**
 * Dialplan's needs-attention column: one frosted card per item, ordered by what goes offline first.
 * When it bites sits in a small pill (peach with a sunset dot when urgent), the stake leads as a big
 * light figure with its caption, and a small picture of the item's own data is drawn straight on the
 * card. One card is open at a time, solid white, with its action and a ⋯ menu. On the phone the
 * column becomes an inset grouped list of the first three with "Show all".
 */
export function AlertBoard({
  title,
  subtitle,
  countLabel = "items",
  items,
  emptyLabel = "Nothing needs you right now.",
  onOpen,
  onAction,
  onSnooze,
  onShare,
}: AlertBoardProps) {
  const [snoozed, setSnoozed] = useState<string[]>([])
  const visible = items.filter((x) => !snoozed.includes(x.id))
  const [openId, setOpenId] = useState<string | null>(visible[0]?.id ?? null)
  const [all, setAll] = useState(false)
  const hid = useId()
  const snooze = (id: string) => {
    setSnoozed((s) => [...s, id])
    onSnooze?.(id)
  }
  const rows = all ? visible : visible.slice(0, 3)
  return (
    <section aria-labelledby={`${hid}-h`} {...stylex.props(s.col)}>
      <header {...stylex.props(s.head)}>
        <h2 id={`${hid}-h`} {...stylex.props(s.h)}>
          {title}
        </h2>
        <p {...stylex.props(s.sub)}>
          {visible.length} {countLabel} · {subtitle}
        </p>
      </header>

      {visible.length === 0 ? (
        <p {...stylex.props(s.empty)}>{emptyLabel}</p>
      ) : (
        <>
          <ul {...stylex.props(s.cards)}>
            {visible.map((it) => (
              <li key={it.id}>
                <AlertCard
                  it={it}
                  open={openId === it.id}
                  onToggle={() => setOpenId((cur) => (cur === it.id ? null : it.id))}
                  onOpen={onOpen}
                  onAction={onAction}
                  onSnooze={snooze}
                  onShare={onShare}
                />
              </li>
            ))}
          </ul>

          <ul {...stylex.props(s.group)}>
            {rows.map((it) => (
              <li key={it.id}>
                <button type="button" onClick={() => onAction?.(it.id)} {...stylex.props(s.row)}>
                  <span {...stylex.props(s.thumb)}>
                    <Glyph spec={pictureOf(it)} w={72} h={60} top={10} />
                  </span>
                  <span {...stylex.props(s.rowText)}>
                    <span {...stylex.props(s.rowTitle)}>{it.title}</span>
                    <span {...stylex.props(s.rowMeta)}>
                      {it.when && (
                        <>
                          <span {...stylex.props(s.rowWhen, it.level === "high" && s.rowWhenHigh)}>{it.when}</span> ·{" "}
                        </>
                      )}
                      {it.action}
                    </span>
                  </span>
                  <HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={1.6} aria-hidden />
                </button>
              </li>
            ))}
            {visible.length > 3 && (
              <li>
                <button type="button" aria-expanded={all} onClick={() => setAll((v) => !v)} {...stylex.props(s.row, s.more)}>
                  <span>{all ? "Show fewer" : `Show all ${visible.length}`}</span>
                  <HugeiconsIcon icon={ArrowRight01Icon} size={18} strokeWidth={1.6} aria-hidden />
                </button>
              </li>
            )}
          </ul>
        </>
      )}
    </section>
  )
}

function AlertCard({
  it,
  open,
  onToggle,
  onOpen,
  onAction,
  onSnooze,
  onShare,
}: {
  it: AlertBoardItem
  open: boolean
  onToggle: () => void
  onOpen?: (id: string) => void
  onAction?: (id: string) => void
  onSnooze: (id: string) => void
  onShare?: (id: string) => void
}) {
  const id = useId()
  const stake = stakeOf(it)
  const menu = [
    { label: "Read the full detail", icon: InformationCircleIcon, run: () => onOpen?.(it.id) },
    { label: "Snooze for 24 hours", icon: Clock01Icon, run: () => onSnooze(it.id) },
    ...(onShare ? [{ label: "Email this to a teammate", icon: Mail01Icon, run: () => onShare(it.id) }] : []),
  ]
  return (
    <article aria-label={it.title} {...stylex.props(s.card, open && s.cardOpen)}>
      <button type="button" aria-expanded={open} aria-controls={`${id}-d`} onClick={onToggle} {...stylex.props(s.head2)}>
        {it.when && (
          <span {...stylex.props(s.when, it.level === "high" && s.whenHigh)}>
            {it.level === "high" && <i aria-hidden {...stylex.props(s.whenDot)} />}
            {it.when}
          </span>
        )}
        {stake && (
          <span {...stylex.props(s.stake)}>
            <span {...stylex.props(s.stakeFig)}>{stake.value}</span>
            <span {...stylex.props(s.stakeCap)}>{stake.caption}</span>
          </span>
        )}
        <span {...stylex.props(s.pic)}>
          <Glyph spec={pictureOf(it)} w={96} h={64} top={4} />
        </span>
        <span {...stylex.props(s.title, !open && s.clamp)}>{it.title}</span>
      </button>
      <div id={`${id}-d`} inert={!open} {...stylex.props(s.reveal, open && s.revealOpen)}>
        <div {...stylex.props(s.revealInner, open && s.revealInnerOpen)}>
          <div {...stylex.props(s.actions)}>
            <button type="button" onClick={() => onAction?.(it.id)} {...stylex.props(s.quiet)}>
              {it.action}
            </button>
            <Menu label={`More for ${it.title}`} items={menu} />
          </div>
        </div>
      </div>
    </article>
  )
}

/** The ⋯ menu: a round gray button and a compact anchored popover with 44 px rows on the phone. */
function Menu({ label, items }: { label: string; items: { label: string; icon: typeof Clock01Icon; run: () => void }[] }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const wrap = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false)
    }
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        btn.current?.focus()
      }
    }
    document.addEventListener("pointerdown", down)
    document.addEventListener("keydown", key)
    return () => {
      document.removeEventListener("pointerdown", down)
      document.removeEventListener("keydown", key)
    }
  }, [open])
  return (
    <div ref={wrap} {...stylex.props(s.menuWrap)}>
      <button
        ref={btn}
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        {...stylex.props(s.round)}
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} size={18} strokeWidth={1.6} aria-hidden />
      </button>
      {open && (
        <div id={id} role="menu" aria-label={label} {...stylex.props(s.menu)}>
          {items.map((m) => (
            <button
              key={m.label}
              type="button"
              role="menuitem"
              onClick={() => {
                m.run()
                setOpen(false)
              }}
              {...stylex.props(s.item)}
            >
              <HugeiconsIcon icon={m.icon} size={16} strokeWidth={1.6} aria-hidden />
              <span {...stylex.props(s.itemLabel)}>{m.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/* ---------- The pictures: each item's own data, drawn in dots and the rose → coral → tangerine marks. ---------- */

const STOPS: [number, [number, number, number]][] = [
  [0, [0xe0, 0x43, 0x8f]],
  [0.55, [0xf2, 0x55, 0x6a]],
  [1, [0xf7, 0x71, 0x2b]],
]

/** A color along the data gradient, 0 → 1. */
function dataColor(t: number) {
  const x = Math.max(0, Math.min(1, t))
  const i = x <= STOPS[1][0] ? 0 : 1
  const [a, ca] = STOPS[i]
  const [b, cb] = STOPS[i + 1]
  const k = (x - a) / (b - a)
  const c = ca.map((v, j) => Math.round(v + (cb[j] - v) * k))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}

const EMPTY = "rgba(35,35,34,0.13)"

type Box = { x: number; y: number; w: number; h: number }

/** `top` keeps clear of a pill sitting on the tile's top edge. Decorative: the figure it draws is in the text beside it. */
function Glyph({ spec, w, h, top = 8 }: { spec: Pic; w: number; h: number; top?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const pad = 8
  const box = { x: pad, y: top, w: w - pad * 2, h: h - top - pad }
  return (
    <svg aria-hidden viewBox={`0 0 ${w} ${h}`} width={w} height={h} {...stylex.props(s.svg)}>
      {spec.kind === "dots" && <Dots n={spec.n} box={box} />}
      {spec.kind === "meter" && <Meter pct={spec.pct} box={box} id={uid} />}
      {spec.kind === "weeks" && <Weeks weeks={spec.weeks} box={box} id={uid} />}
      {spec.kind === "bars" && <Bars values={spec.values} limit={spec.limit} box={box} id={uid} />}
      {spec.kind === "card" && <Card last4={spec.last4} box={box} id={uid} />}
      {spec.kind === "versions" && <Versions from={spec.from} to={spec.to} box={box} id={uid} />}
    </svg>
  )
}

function Dots({ n, box }: { n: number; box: Box }) {
  const step = 7
  const cols = Math.floor(box.w / step) + 1
  const rows = Math.floor(box.h / step) + 1
  const x0 = box.x + (box.w - (cols - 1) * step) / 2
  const y1 = box.y + box.h - (box.h - (rows - 1) * step) / 2
  const filled = Math.min(n, cols * rows)
  const cells = []
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c
      const on = i < filled
      cells.push(
        <circle
          key={i}
          cx={x0 + c * step}
          cy={y1 - r * step}
          r={on ? 2.3 : 1.6}
          fill={on ? dataColor(c / Math.max(1, cols - 1)) : EMPTY}
          style={on ? { animationDelay: `${Math.min(i, 60) * 9}ms` } : undefined}
          {...stylex.props(on && s.pop)}
        />,
      )
    }
  return <g>{cells}</g>
}

function Grad({ id, vertical = false }: { id: string; vertical?: boolean }) {
  return (
    <linearGradient id={id} x1="0" y1={vertical ? "1" : "0"} x2={vertical ? "0" : "1"} y2="0">
      <stop offset="0" stopColor="#E0438F" />
      <stop offset="0.55" stopColor="#F2556A" />
      <stop offset="1" stopColor="#F7712B" />
    </linearGradient>
  )
}

/** Past a line: dark diagonal hatching. */
function Hatch({ id }: { id: string }) {
  return (
    <pattern id={id} width={4} height={4} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width={4} height={4} fill="rgba(35,35,34,0.06)" />
      <rect width={1.4} height={4} fill="rgba(35,35,34,0.38)" />
    </pattern>
  )
}

function Meter({ pct, box, id }: { pct: number; box: Box; id: string }) {
  const r = Math.min(box.w / 2, box.h) - 4
  const cx = box.x + box.w / 2
  const cy = box.y + box.h - 2
  const at = (t: number) => {
    const a = Math.PI * (1 - t)
    return [cx + r * Math.cos(a), cy - r * Math.sin(a)]
  }
  const [sx, sy] = at(0)
  const [ex, ey] = at(1)
  const [px, py] = at(Math.max(0.001, Math.min(1, pct / 100)))
  return (
    <g>
      <defs>
        <Grad id={`m${id}`} />
      </defs>
      <path d={`M${sx} ${sy}A${r} ${r} 0 0 1 ${ex} ${ey}`} fill="none" stroke={EMPTY} strokeWidth={7} strokeLinecap="round" />
      <path
        d={`M${sx} ${sy}A${r} ${r} 0 0 1 ${px} ${py}`}
        fill="none"
        stroke={`url(#m${id})`}
        strokeWidth={7}
        strokeLinecap="round"
        pathLength={1}
        {...stylex.props(s.draw)}
      />
      <circle cx={px} cy={py} r={4.5} fill="#FFFFFF" stroke="rgba(0,0,0,0.14)" strokeWidth={1} />
    </g>
  )
}

function Weeks({ weeks, box, id }: { weeks: { cost: number; funds: number }[]; box: Box; id: string }) {
  const max = Math.max(1, ...weeks.flatMap((w) => [w.cost, w.funds]))
  const gap = 4
  const bw = (box.w - gap * (weeks.length - 1)) / Math.max(1, weeks.length)
  const y = (v: number) => box.y + box.h - (v / max) * box.h
  return (
    <g>
      <defs>
        <Grad id={`w${id}`} vertical />
        <Hatch id={`h${id}`} />
      </defs>
      {weeks.map((w, i) => {
        const x = box.x + i * (bw + gap)
        const covered = Math.min(w.cost, w.funds)
        return (
          <g key={i}>
            <rect x={x} y={y(w.funds)} width={bw} height={box.y + box.h - y(w.funds)} rx={2.5} fill="#FBDDD0" />
            <rect x={x + 2} y={y(covered)} width={bw - 4} height={box.y + box.h - y(covered)} rx={2} fill={`url(#w${id})`} {...stylex.props(s.grow)} />
            {w.cost > w.funds && <rect x={x + 2} y={y(w.cost)} width={bw - 4} height={y(w.funds) - y(w.cost)} rx={2} fill={`url(#h${id})`} />}
            <line x1={x} x2={x + bw} y1={y(w.funds)} y2={y(w.funds)} stroke="#E0438F" strokeWidth={1.2} strokeDasharray="2 2" />
          </g>
        )
      })}
    </g>
  )
}

function Bars({ values, limit, box, id }: { values: number[]; limit: number; box: Box; id: string }) {
  const lim = limit > 0 ? limit : Math.max(1, ...values)
  const max = Math.max(lim * 1.08, ...values)
  const step = box.w / Math.max(1, values.length)
  const bw = Math.max(1.6, step - 1.2)
  const y = (v: number) => box.y + box.h - (v / max) * box.h
  return (
    <g>
      <defs>
        <Hatch id={`o${id}`} />
      </defs>
      {values.map((v, i) => {
        const x = box.x + i * step
        const base = Math.min(v, lim)
        return (
          <g key={i}>
            <rect x={x} y={y(base)} width={bw} height={box.y + box.h - y(base)} rx={1} fill={dataColor(0.52 * (base / lim))} {...stylex.props(s.grow)} />
            {v > lim && <rect x={x} y={y(v)} width={bw} height={y(lim) - y(v)} rx={1} fill={`url(#o${id})`} {...stylex.props(s.grow)} />}
          </g>
        )
      })}
      <line x1={box.x} x2={box.x + box.w} y1={y(lim)} y2={y(lim)} stroke="rgba(35,35,34,0.28)" strokeWidth={1} strokeDasharray="2 2" />
    </g>
  )
}

function Card({ last4, box, id }: { last4: string; box: Box; id: string }) {
  const cw = Math.min(box.w, (box.h - 2) * 1.58)
  const ch = cw / 1.58
  const x = box.x + (box.w - cw) / 2
  const y = box.y + (box.h - ch) / 2
  return (
    <g transform={`rotate(-8 ${x + cw / 2} ${y + ch / 2})`}>
      <defs>
        <linearGradient id={`c${id}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#E0438F" />
          <stop offset="0.55" stopColor="#F2556A" />
          <stop offset="1" stopColor="#F7712B" />
        </linearGradient>
      </defs>
      <rect x={x} y={y} width={cw} height={ch} rx={5} fill={`url(#c${id})`} />
      <rect x={x + 6} y={y + ch * 0.3} width={cw * 0.2} height={ch * 0.22} rx={1.5} fill="#FDE3D3" />
      <text x={x + cw - 6} y={y + ch - 6} textAnchor="end" fontSize={ch * 0.2} fill="#FFFFFF" fontFamily="inherit" letterSpacing="0.06em">
        ···· {last4}
      </text>
    </g>
  )
}

function Versions({ from, to, box, id }: { from: string; to: string; box: Box; id: string }) {
  const cy = box.y + box.h * 0.48
  const a = box.x + 6
  const b = box.x + box.w - 6
  const ticks = 5
  return (
    <g>
      <defs>
        <Grad id={`v${id}`} />
      </defs>
      <line x1={a} x2={b} y1={cy} y2={cy} stroke={`url(#v${id})`} strokeWidth={2} strokeDasharray="1 4" strokeLinecap="round" />
      {Array.from({ length: ticks }, (_, i) => (
        <circle key={i} cx={a + ((b - a) * (i + 1)) / (ticks + 1)} cy={cy} r={1.6} fill={EMPTY} />
      ))}
      <circle cx={a} cy={cy} r={4.5} fill="#FFFFFF" stroke="#F2556A" strokeWidth={2} />
      <circle cx={b} cy={cy} r={5.5} fill="#F7712B" stroke="#FFFFFF" strokeWidth={1.5} />
      <text x={a} y={cy + 17} textAnchor="start" fontSize={9} fill="#6B6B68" fontFamily="inherit">
        {from}
      </text>
      <text x={b} y={cy + 17} textAnchor="end" fontSize={9} fill="#232322" fontFamily="inherit">
        {to}
      </text>
    </g>
  )
}

const pop = stylex.keyframes({ from: { opacity: 0, transform: "scale(0.2)" }, to: { opacity: 1, transform: "scale(1)" } })
const rise = stylex.keyframes({ from: { transform: "scaleY(0)" }, to: { transform: "scaleY(1)" } })
const trace = stylex.keyframes({ from: { strokeDasharray: "0 1" }, to: { strokeDasharray: "1 0" } })

const s = stylex.create({
  col: { display: "grid", gap: 12, alignContent: "start", minWidth: 0, color: "#232322" },
  /** Desktop shows the cards without a heading (still read out); the phone's grouped list keeps its large title. */
  head: {
    position: { default: "absolute", [PHONE]: "static" },
    width: { default: 1, [PHONE]: "auto" },
    height: { default: 1, [PHONE]: "auto" },
    overflow: { default: "hidden", [PHONE]: "visible" },
    clipPath: { default: "inset(50%)", [PHONE]: "none" },
    whiteSpace: { default: "nowrap", [PHONE]: "normal" },
    display: "grid",
    gap: 3,
    paddingInline: 4,
    paddingBottom: 4,
  },
  h: { margin: 0, fontSize: { default: 16, [PHONE]: 22 }, fontWeight: { default: 400, [PHONE]: 500 }, letterSpacing: { default: null, [PHONE]: "-0.01em" } },
  sub: { margin: 0, fontSize: { default: 12, [PHONE]: 13 }, color: "#6B6B68" },
  empty: { margin: 0, padding: 16, borderRadius: 14, backgroundColor: "rgba(255,255,255,0.62)", fontSize: 13, color: "#6B6B68" },
  cards: { display: { default: "grid", [PHONE]: "none" }, gap: 8, margin: 0, padding: 0, listStyle: "none" },
  card: {
    display: "grid",
    paddingBlock: 14,
    paddingInline: 16,
    borderRadius: 14,
    backgroundColor: { default: "rgba(255,255,255,0.62)", ":hover": "rgba(255,255,255,0.82)" },
    backdropFilter: "blur(24px)",
    WebkitBackdropFilter: "blur(24px)",
    transitionProperty: "background-color",
    transitionDuration: "220ms",
  },
  cardOpen: { backgroundColor: { default: "#FFFFFF", ":hover": "#FFFFFF" } },
  head2: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    cursor: "pointer",
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) 96px",
    gridTemplateAreas: '"when pic" "stake pic" "title title"',
    columnGap: 10,
    rowGap: 4,
    alignItems: "end",
    width: "100%",
    textAlign: "left",
    fontFamily: "inherit",
    color: "#232322",
    borderRadius: 10,
  },
  when: {
    gridArea: "when",
    justifySelf: "start",
    alignSelf: "start",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 22,
    paddingInline: 9,
    borderRadius: 999,
    backgroundColor: "#F4F4F3",
    color: "#6B6B68",
    fontSize: 11,
    fontWeight: 500,
    whiteSpace: "nowrap",
  },
  whenHigh: { backgroundColor: "#FDE3D3", color: "#232322" },
  whenDot: { width: 6, height: 6, borderRadius: 999, backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)" },
  stake: { gridArea: "stake", display: "flex", alignItems: "baseline", gap: 6, minWidth: 0, paddingTop: 6 },
  stakeFig: { fontSize: 28, fontWeight: 300, letterSpacing: "-0.03em", lineHeight: 1, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  stakeCap: { fontSize: 12, color: "#6B6B68", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", minWidth: 0 },
  pic: { gridArea: "pic", display: "flex", justifyContent: "flex-end", alignSelf: "end" },
  title: { gridArea: "title", fontSize: 13, fontWeight: 400, lineHeight: 1.35, color: "#6B6B68", paddingTop: 6 },
  /** One line while closed. */
  clamp: { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  reveal: {
    display: "grid",
    gridTemplateRows: "0fr",
    transitionProperty: "grid-template-rows",
    transitionDuration: "320ms",
    transitionTimingFunction: "cubic-bezier(.32,.72,0,1)",
  },
  revealOpen: { gridTemplateRows: "1fr" },
  revealInner: { minHeight: 0, overflow: "hidden", display: "grid", gap: 10 },
  /** Open, the ⋯ menu may hang below the card. */
  revealInnerOpen: { overflow: "visible" },
  actions: { display: "flex", alignItems: "center", gap: 6, paddingTop: 10 },
  quiet: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: { default: 34, [PHONE]: 44 },
    paddingInline: { default: 14, [PHONE]: 16 },
    borderRadius: 999,
    backgroundColor: { default: "#ECECEB", ":hover": "#E2E2E1" },
    color: "#232322",
    fontFamily: "inherit",
    fontSize: { default: 13, [PHONE]: 14 },
    whiteSpace: "nowrap",
    transform: { default: null, ":active": "scale(0.97)" },
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
  },
  menuWrap: { position: "relative" },
  round: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-grid",
    placeItems: "center",
    flexShrink: 0,
    padding: 0,
    width: { default: 36, [PHONE]: 44 },
    height: { default: 36, [PHONE]: 44 },
    borderRadius: 999,
    backgroundColor: { default: "#ECECEB", ":hover": "#E2E2E1" },
    color: "#232322",
    transform: { default: null, ":active": "scale(0.97)" },
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
  },
  menu: {
    position: "absolute",
    top: "calc(100% + 6px)",
    right: 0,
    zIndex: 40,
    minWidth: 220,
    padding: 6,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.96)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(0,0,0,0.07)",
    display: "grid",
  },
  item: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 10,
    width: "100%",
    minHeight: { default: 36, [PHONE]: 44 },
    paddingInline: 10,
    borderRadius: 10,
    backgroundColor: { default: "transparent", ":hover": "#F4F4F3", ":focus-visible": "#F4F4F3" },
    color: "#232322",
    fontFamily: "inherit",
    fontSize: { default: 13, [PHONE]: 15 },
    textAlign: "left",
  },
  itemLabel: { flex: "1 1 auto", display: "grid", gap: 1, paddingBlock: 6 },

  group: {
    display: { default: "none", [PHONE]: "grid" },
    margin: 0,
    padding: 0,
    listStyle: "none",
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
  },
  row: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: 12,
    minHeight: 64,
    paddingBlock: 10,
    paddingInline: 12,
    backgroundColor: { default: "transparent", ":active": "#F4F4F3" },
    color: "#232322",
    textAlign: "left",
    fontFamily: "inherit",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "rgba(0,0,0,0.045)",
    transitionProperty: "background-color",
    transitionDuration: "140ms",
  },
  more: { minHeight: 52, justifyContent: "space-between", fontSize: 15, borderBottomWidth: 0, paddingInline: 16 },
  thumb: {
    position: "relative",
    display: "grid",
    placeItems: "center",
    width: 72,
    height: 60,
    flexShrink: 0,
    borderRadius: 10,
    backgroundColor: "#F4F4F3",
    overflow: "hidden",
  },
  rowText: { display: "grid", gap: 3, flex: "1 1 auto", minWidth: 0 },
  rowTitle: { fontSize: 15, lineHeight: 1.3 },
  rowMeta: { fontSize: 13, color: "#6B6B68" },
  rowWhen: { color: "#232322" },
  rowWhenHigh: { fontWeight: 500 },

  svg: { display: "block", overflow: "visible" },
  pop: { transformBox: "fill-box", transformOrigin: "center", animationName: pop, animationDuration: "420ms", animationTimingFunction: "cubic-bezier(.32,.72,0,1)", animationFillMode: "both" },
  grow: { transformBox: "fill-box", transformOrigin: "bottom", animationName: rise, animationDuration: "520ms", animationTimingFunction: "cubic-bezier(.32,.72,0,1)", animationFillMode: "both" },
  draw: { animationName: trace, animationDuration: "700ms", animationTimingFunction: "cubic-bezier(.32,.72,0,1)", animationFillMode: "both" },
})
