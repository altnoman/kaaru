"use client"

import { useEffect, useId, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { MoreHorizontalIcon } from "@hugeicons/core-free-icons"

import type { ShareBarProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const BLUR = "blur(20px)"
const LIME = "#E3E65A"
const ON_TILE = "#FFFFFF"
const ON_TILE_MUTED = "rgba(255,255,255,.85)"

/** The first view's parts get their own pastels, in order. */
const HUES = ["#FFB68E", "#A3AAFF", "#86E3BC", "#F3B6DF", "#93D4F5", "#E7DCC8"]
/** Every other view: one white, stepping down, so the order reads before the names. */
const STEPS = [1, 0.8, 0.64, 0.5, 0.4, 0.32, 0.26, 0.2]

/**
 * The month's spend on a periwinkle glass tile over the night photo. One bar holds the period: its
 * length is the last period's total, the filled part is this one so far, cut into the parts in their
 * own colors, and a lime notch marks how far through the period today is. The list under it is the key;
 * pointing at a row lights its segment and dims the rest.
 */
export function ShareBar({ title, subtitle, views, viewsLabel, menu, menuLabel, onMenu, onPick, period }: ShareBarProps) {
  const [viewId, setViewId] = useState(views[0]?.id)
  const [hot, setHot] = useState<number | null>(null)
  const viewIndex = Math.max(0, views.findIndex((v) => v.id === viewId))
  const view = views[viewIndex]
  if (!view) return null
  const parts = view.parts
  const total = parts.reduce((a, p) => a + p.value, 0)
  const last = period?.previous ?? 0
  const scale = Math.max(last, total, 1)
  const colorOf = (i: number) => (viewIndex === 0 ? HUES[i % HUES.length] : `rgba(255,255,255,${STEPS[Math.min(i, STEPS.length - 1)]})`)
  const pct = (v: number) => (total ? Math.round((v / total) * 100) : 0)

  let at = 0
  return (
    <section aria-label={title} data-surface="dark" {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          {subtitle && <p {...stylex.props(s.lede)}>{subtitle}</p>}
        </div>
        {menu && menu.length > 0 && (
          <div {...stylex.props(s.tools)}>
            <Menu label={`${menuLabel ?? title} options`} items={menu} onPick={(id) => onMenu?.(id)} />
          </div>
        )}
      </header>

      <div {...stylex.props(s.lead)}>
        <span {...stylex.props(s.figure)}>{view.total}</span>
        {period?.pace && (
          <span {...stylex.props(s.pace)}>
            <span>
              On pace for <b {...stylex.props(s.paceVal)}>{period.pace}</b>
            </span>
            {period.paceNote && <span {...stylex.props(s.paceDelta)}>{period.paceNote}</span>}
          </span>
        )}
      </div>

      <figure {...stylex.props(s.track)}>
        <div aria-hidden {...stylex.props(s.rail)}>
          {parts.map((p, i) => {
            const left = (at / scale) * 100
            at += p.value
            const lit = hot === null || hot === i
            return <span key={p.label} {...stylex.props(s.seg, s.place(left, (p.value / scale) * 100), s.paint(colorOf(i)), !lit && s.segDim)} />
          })}
          {period && last > 0 && <span {...stylex.props(s.notch, s.at(Math.min(1, Math.max(0, period.elapsed)) * 100))} />}
        </div>
        {period && last > 0 && (
          <figcaption {...stylex.props(s.trackText)}>
            <span>
              <b {...stylex.props(s.strong)}>{Math.round((total / last) * 100)}%</b> of {period.previousLabel}
            </span>
            <span {...stylex.props(s.today)}>
              <span aria-hidden {...stylex.props(s.todayKey)} />
              {period.elapsedLabel}
            </span>
          </figcaption>
        )}
      </figure>

      {views.length > 1 && (
        <div role="radiogroup" aria-label={viewsLabel ?? "View"} {...stylex.props(s.segTrack)}>
          {views.map((v) => {
            const on = v.id === view.id
            return (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  setViewId(v.id)
                  setHot(null)
                }}
                {...stylex.props(s.segItem, on ? s.segOn : s.segOff)}
              >
                {v.label}
              </button>
            )
          })}
        </div>
      )}

      <ul {...stylex.props(s.rows)} onPointerLeave={() => setHot(null)}>
        {parts.map((p, i) => {
          const lit = hot === null || hot === i
          return (
            <li key={p.label}>
              <button
                type="button"
                aria-label={`${p.label}${p.note ? `, ${p.note}` : ""}: ${p.display}, ${pct(p.value)}%`}
                onPointerEnter={() => setHot(i)}
                onFocus={() => setHot(i)}
                onBlur={() => setHot(null)}
                onClick={() => onPick?.(view.id, p.label)}
                {...stylex.props(s.row, !lit && s.rowDim)}
              >
                <span aria-hidden {...stylex.props(s.key, s.paint(colorOf(i)))} />
                <span {...stylex.props(s.name)}>
                  <span {...stylex.props(s.label)}>{p.label}</span>
                  {p.note && <span {...stylex.props(s.note)}>{p.note}</span>}
                </span>
                <span {...stylex.props(s.val)}>{p.display}</span>
                <span {...stylex.props(s.pct)}>{pct(p.value)}%</span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** The round ⋯ on the tile and its menu, dropped below it. Arrow keys move, Escape closes. */
function Menu({ label, items, onPick }: { label: string; items: NonNullable<ShareBarProps["menu"]>; onPick: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => {
      const t = e.target as Node
      if (btn.current?.contains(t) || panel.current?.contains(t)) return
      setOpen(false)
    }
    document.addEventListener("pointerdown", down)
    return () => document.removeEventListener("pointerdown", down)
  }, [open])

  const toggle = () => {
    setOpen((o) => !o)
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus())
  }
  const onKey = (e: React.KeyboardEvent) => {
    const list = Array.from(panel.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
    const i = list.indexOf(document.activeElement as HTMLElement)
    if (e.key === "Escape") {
      e.stopPropagation()
      setOpen(false)
      btn.current?.focus()
    }
    if (e.key === "ArrowDown") {
      e.preventDefault()
      list[(i + 1) % list.length]?.focus()
    }
    if (e.key === "ArrowUp") {
      e.preventDefault()
      list[(i - 1 + list.length) % list.length]?.focus()
    }
  }

  return (
    <div {...stylex.props(s.menuWrap)}>
      <button
        ref={btn}
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
        {...stylex.props(s.round)}
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} size={18} strokeWidth={1.6} aria-hidden />
      </button>
      {open && (
        <div ref={panel} id={id} role="menu" aria-label={label} onKeyDown={onKey} {...stylex.props(s.panel)}>
          {items.map((it) => (
            <button
              key={it.id}
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                onPick(it.id)
                setOpen(false)
                btn.current?.focus()
              }}
              {...stylex.props(s.item)}
            >
              <span {...stylex.props(s.texts)}>
                <span>{it.label}</span>
                {it.detail && <span {...stylex.props(s.detail)}>{it.detail}</span>}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const s = stylex.create({
  card: {
    boxSizing: "border-box",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: 12,
    minWidth: 0,
    flexGrow: 1,
    padding: { default: 20, [PHONE]: 18 },
    borderRadius: { default: 28, [PHONE]: 22 },
    isolation: "isolate",
    backdropFilter: "blur(32px)",
    color: ON_TILE,
    // The periwinkle tile as a lavender tint over the photo, its light end a highlight top right.
    backgroundColor: "rgba(205,210,250,.16)",
    backgroundImage:
      "radial-gradient(46% 42% at 100% 0%, rgba(185,188,235,.22) 0%, transparent 100%), linear-gradient(160deg, rgba(205,210,250,.16) 0%, rgba(205,210,250,.10) 75%, rgba(205,210,250,.16) 100%)",
    fontSize: 14,
    lineHeight: 1.45,
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minWidth: 0 },
  titles: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.3, color: "inherit", letterSpacing: "-0.005em" },
  lede: { margin: 0, fontSize: 13, lineHeight: 1.4, color: ON_TILE_MUTED },
  tools: { display: "flex", alignItems: "center", gap: 6, flexShrink: 0 },
  lead: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12, flexWrap: "wrap" },
  figure: {
    fontFamily: "Urbanist, Inter, ui-sans-serif, system-ui, sans-serif",
    fontSize: 40,
    fontWeight: 400,
    letterSpacing: "-0.025em",
    lineHeight: 1,
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },
  pace: { display: "flex", flexDirection: "column", alignItems: "flex-end", fontSize: 12, color: ON_TILE_MUTED, paddingBottom: 4 },
  paceVal: { fontSize: 15, fontWeight: 600, color: ON_TILE, fontVariantNumeric: "tabular-nums" },
  paceDelta: { fontSize: 12, color: ON_TILE_MUTED },
  track: { margin: 0, display: "flex", flexDirection: "column", gap: 8 },
  // The last period's total; the parts sit on it end to end, a hairline of air between them.
  rail: { position: "relative", height: 14, borderRadius: 999, backgroundColor: "rgba(255,255,255,.12)" },
  seg: {
    position: "absolute",
    top: 0,
    bottom: 0,
    minWidth: 3,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    borderTopLeftRadius: { default: 4, ":first-child": 999 },
    borderBottomLeftRadius: { default: 4, ":first-child": 999 },
    transition: {
      default: "opacity 140ms, left .4s cubic-bezier(.2,.8,.2,1), width .4s cubic-bezier(.2,.8,.2,1)",
      "@media (prefers-reduced-motion: reduce)": "none",
    },
  },
  place: (left: number, width: number) => ({ left: `${left}%`, width: `calc(${width}% - 2px)` }),
  paint: (c: string) => ({ backgroundColor: c }),
  segDim: { opacity: 0.28 },
  notch: { position: "absolute", top: -5, bottom: -5, width: 3, marginLeft: -1.5, borderRadius: 999, backgroundColor: LIME },
  at: (pct: number) => ({ left: `${pct}%` }),
  trackText: { display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", fontSize: 12, color: ON_TILE_MUTED },
  strong: { fontWeight: 600, color: ON_TILE },
  today: { display: "inline-flex", alignItems: "center", gap: 6 },
  todayKey: { width: 3, height: 12, borderRadius: 999, backgroundColor: LIME },
  // The view switch: a dark wash track on the tile, the picked view a bright lens.
  segTrack: {
    display: "flex",
    width: "100%",
    boxSizing: "border-box",
    alignItems: "center",
    gap: 2,
    padding: 3,
    borderRadius: 999,
    maxWidth: "100%",
    backgroundColor: { default: "rgba(8,14,18,.28)", ":hover": "rgba(8,14,18,.40)" },
    backdropFilter: BLUR,
    color: ON_TILE,
  },
  segItem: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    flexGrow: 1,
    flexBasis: 0,
    height: { default: 32, [PHONE]: 38 },
    paddingInline: 6,
    borderRadius: 999,
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    transition: "background-color 140ms, color 140ms, transform 140ms",
    transform: { default: null, ":active": "scale(.97)" },
    outline: { default: "none", ":focus-visible": "2px solid #F3F5F6" },
    outlineOffset: 2,
  },
  segOff: { backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,.26)" }, color: ON_TILE },
  segOn: { backgroundColor: "rgba(255,255,255,.20)", backdropFilter: BLUR, color: "#F3F5F6" },
  rows: { display: "flex", flexDirection: "column", margin: 0, padding: 0, listStyle: "none" },
  row: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,.08)", ":focus-visible": "rgba(255,255,255,.08)" },
    cursor: "pointer",
    width: "100%",
    minHeight: 38,
    display: "grid",
    gridTemplateColumns: "8px minmax(0, 1fr) auto 32px",
    alignItems: "center",
    gap: 10,
    paddingBlock: 3,
    paddingInline: 8,
    marginInline: -8,
    borderRadius: 10,
    font: "inherit",
    textAlign: "left",
    color: ON_TILE,
    transition: "background-color 140ms, opacity 140ms",
    outline: { default: "none", ":focus-visible": "2px solid #F3F5F6" },
    outlineOffset: 2,
  },
  rowDim: { opacity: 0.45 },
  key: { width: 8, height: 8, borderRadius: 999 },
  name: { display: "flex", flexDirection: "column", minWidth: 0, lineHeight: 1.25 },
  label: { fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  note: { fontSize: 11, color: ON_TILE_MUTED, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  val: { fontSize: 13, fontWeight: 600, fontVariantNumeric: "tabular-nums", textAlign: "right" },
  pct: { fontSize: 11, color: ON_TILE_MUTED, textAlign: "right", fontVariantNumeric: "tabular-nums" },
  menuWrap: { position: "relative", display: "inline-flex" },
  round: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    width: 32,
    height: 32,
    padding: 0,
    borderRadius: 999,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    position: "relative",
    transition: "background-color 140ms, transform 140ms",
    transform: { default: null, ":active": "scale(.95)" },
    // A dark wash, so the white glyph keeps its contrast over the photo.
    backgroundColor: { default: "rgba(8,14,18,.28)", ":hover": "rgba(8,14,18,.40)" },
    backdropFilter: BLUR,
    color: ON_TILE,
    "::after": { content: '""', position: "absolute", inset: -4 },
    outline: { default: "none", ":focus-visible": "2px solid #F3F5F6" },
    outlineOffset: 2,
  },
  panel: {
    position: "absolute",
    top: "calc(100% + 6px)",
    right: 0,
    zIndex: 40,
    minWidth: 220,
    maxWidth: "min(320px, calc(100vw - 32px))",
    padding: 6,
    borderRadius: 18,
    backgroundColor: "rgba(34,42,50,.90)",
    backdropFilter: "blur(24px)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.14)",
    color: "#F3F5F6",
    display: "flex",
    flexDirection: "column",
  },
  item: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,.07)", ":focus-visible": "rgba(255,255,255,.07)" },
    outline: "none",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 44,
    paddingInline: 12,
    borderRadius: 12,
    font: "inherit",
    textAlign: "left",
    fontSize: 14,
    color: "#F3F5F6",
  },
  texts: { display: "flex", flexDirection: "column", gap: 1, minWidth: 0 },
  detail: { fontSize: 12, color: "#B7C0BB" },
})
