"use client"

import { useEffect, useId, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Download01Icon, MoreHorizontalIcon, Tick02Icon } from "@hugeicons/core-free-icons"

import type { CapacityBarsProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

const int = new Intl.NumberFormat("en-US")
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 })

/**
 * Dialplan's peak-use chart: a frosted white card with a gray Stacked / inside-only switch and a round ⋯.
 * Each bucket is one column, rose at the foot warming to tangerine for use inside capacity, with the
 * overflow stacked on top in gray hatching under a thin white seam. A dashed gray line marks the
 * capacity with its label in a white pill. Hover, drag or the arrow keys read a bucket into the line
 * above the plot and dim the other columns.
 */
export function CapacityBars({ title, subtitle, rangeLabel, series, points, limit, menu, menuLabel = "Chart", onMenu, labels = {} }: CapacityBarsProps) {
  const [stacked, setStacked] = useState(true)
  const [exact, setExact] = useState(true)
  const [index, setIndex] = useState<number | null>(null)
  const n = points.length
  const show = (v: number) => (exact ? int.format(Math.round(v)) : compact.format(v))
  const totals = points.map((p) => (stacked ? p.inside + p.over : p.inside))
  const top = Math.max(...totals, (limit?.value ?? 0) * 1.12, 1) * 1.06
  const limitPct = limit ? (limit.value / top) * 100 : null
  const every = Math.max(1, Math.ceil(n / (n > 14 ? 6 : 7)))
  const sel = index !== null ? points[index] : null
  const stackedLabel = labels.stacked ?? "Stacked"
  const insideLabel = labels.insideOnly ?? "Flat-rate only"
  const hint = labels.hint ?? "Hover, tap or use the arrow keys for values"

  const pick = (clientX: number, rect: DOMRect) => {
    if (n === 0) return
    const slot = rect.width / n
    setIndex(Math.max(0, Math.min(n - 1, Math.floor((clientX - rect.left) / slot))))
  }
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") setIndex((v) => Math.min(n - 1, (v ?? -1) + 1))
    if (e.key === "ArrowLeft") setIndex((v) => Math.max(0, (v ?? n) - 1))
  }

  const menuItems = [
    { id: "__exact", label: "Exact numbers", checked: exact },
    { id: "__short", label: "Short numbers", checked: !exact },
    ...(menu ?? []).map((m) => ({ ...m, checked: undefined })),
  ]

  return (
    <section aria-label={title} {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          <p {...stylex.props(s.subtitle)}>
            {subtitle}
            {rangeLabel ? ` · ${rangeLabel}` : ""}
          </p>
        </div>
        <div {...stylex.props(s.actions)}>
          <div role="radiogroup" aria-label="Series" {...stylex.props(s.pills)}>
            {[
              { id: "stacked", label: stackedLabel },
              { id: "flat", label: insideLabel },
            ].map((o) => {
              const on = (o.id === "stacked") === stacked
              return (
                <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => setStacked(o.id === "stacked")} {...stylex.props(s.pill, on && s.pillOn)}>
                  {o.label}
                </button>
              )
            })}
          </div>
          <Menu
            label={`${menuLabel} options`}
            items={menuItems}
            onPick={(id) => {
              if (id === "__exact") setExact(true)
              else if (id === "__short") setExact(false)
              else onMenu?.(id)
            }}
          />
        </div>
      </header>

      <div {...stylex.props(s.readout)} aria-live="polite">
        {sel ? (
          <>
            <span {...stylex.props(s.readLabel)}>{sel.label}</span>
            <span {...stylex.props(s.readItem)}>
              <i {...stylex.props(s.sw, s.swFlat)} /> {series.inside} <b {...stylex.props(s.readVal)}>{show(sel.inside)}</b>
            </span>
            {stacked && (
              <span {...stylex.props(s.readItem)}>
                <i {...stylex.props(s.sw, s.swOver)} /> {series.over} <b {...stylex.props(s.readVal)}>{show(sel.over)}</b>
              </span>
            )}
          </>
        ) : (
          <>
            <span {...stylex.props(s.readItem)}>
              <i {...stylex.props(s.sw, s.swFlat)} /> {series.inside}
            </span>
            {stacked && (
              <span {...stylex.props(s.readItem)}>
                <i {...stylex.props(s.sw, s.swOver)} /> {series.over}
              </span>
            )}
            <span {...stylex.props(s.readHint)}>{hint}</span>
          </>
        )}
      </div>

      <div
        role="img"
        tabIndex={0}
        aria-label={`${title}${rangeLabel ? `, ${rangeLabel}` : ""}. ${limit ? `${limit.label}: ${show(limit.value)}.` : ""} Use left and right arrows to read each bucket.`}
        onPointerDown={(e) => pick(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerMove={(e) => (e.pointerType === "mouse" || e.buttons) && pick(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerLeave={(e) => e.pointerType === "mouse" && setIndex(null)}
        onKeyDown={keys}
        {...stylex.props(s.plot)}
      >
        {limitPct !== null && limit && (
          <span aria-hidden {...stylex.props(s.limit)} style={{ bottom: `${limitPct}%` }}>
            <span {...stylex.props(s.limitLabel)}>
              {show(limit.value)} {limit.label.toLowerCase()}
            </span>
          </span>
        )}
        <span aria-hidden {...stylex.props(s.bars)}>
          {points.map((p, i) => {
            const a = (p.inside / top) * 100
            const b = stacked ? (p.over / top) * 100 : 0
            const dim = index !== null && index !== i
            return (
              <span key={p.label} {...stylex.props(s.col, dim && s.colDim)}>
                <span {...stylex.props(s.stack)} style={{ height: `${a + b}%` }}>
                  {b > 0 && <span {...stylex.props(s.over)} style={{ flexBasis: `${(b / (a + b)) * 100}%` }} />}
                  <span {...stylex.props(s.flat)} />
                </span>
              </span>
            )
          })}
        </span>
      </div>
      <div aria-hidden {...stylex.props(s.axis)}>
        {points.map((p, i) => (
          <span key={p.label} {...stylex.props(s.tick)}>
            {i % every === 0 ? p.label : ""}
          </span>
        ))}
      </div>

      <table {...stylex.props(s.sr)}>
        <caption>
          {title}
          {rangeLabel ? `, ${rangeLabel}` : ""}
        </caption>
        <thead>
          <tr>
            <th scope="col">Bucket</th>
            <th scope="col">{series.inside}</th>
            <th scope="col">{series.over}</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.label}>
              <th scope="row">{p.label}</th>
              <td>{show(p.inside)}</td>
              <td>{show(p.over)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

type Item = { id: string; label: string; checked?: boolean }

/** The round white ⋯ and its compact frosted menu. Arrow keys move, Escape closes. */
function Menu({ label, items, onPick }: { label: string; items: Item[]; onPick: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const wrap = useRef<HTMLDivElement>(null)
  const id = useId()

  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", down)
    return () => document.removeEventListener("pointerdown", down)
  }, [open])

  const onKey = (e: React.KeyboardEvent) => {
    const list = Array.from(panel.current?.querySelectorAll<HTMLElement>("button") ?? [])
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
    <div ref={wrap} {...stylex.props(s.menuWrap)}>
      <button
        ref={btn}
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          setOpen((o) => !o)
          requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>("button")?.focus())
        }}
        {...stylex.props(s.round)}
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} size={18} strokeWidth={1.5} aria-hidden />
      </button>
      {open && (
        <div ref={panel} id={id} role="menu" aria-label={label} tabIndex={-1} onKeyDown={onKey} {...stylex.props(s.menu)}>
          {items.map((it) => (
            <button
              key={it.id}
              type="button"
              role={it.checked === undefined ? "menuitem" : "menuitemradio"}
              aria-checked={it.checked}
              onClick={() => {
                onPick(it.id)
                setOpen(false)
              }}
              {...stylex.props(s.item)}
            >
              {it.checked === undefined && <HugeiconsIcon icon={Download01Icon} size={16} strokeWidth={1.5} aria-hidden />}
              <span {...stylex.props(s.itemLabel)}>{it.label}</span>
              {it.checked && <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={1.5} aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const HATCH = "repeating-linear-gradient(135deg, rgba(35,35,34,0.16) 0 1.5px, transparent 1.5px 7px)"

const s = stylex.create({
  card: {
    position: "relative",
    boxSizing: "border-box",
    minWidth: 0,
    padding: { default: 20, [PHONE]: 16 },
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.62)",
    backdropFilter: "blur(24px) saturate(1.2)",
    WebkitBackdropFilter: "blur(24px) saturate(1.2)",
    display: "grid",
    gap: 12,
    color: "#232322",
  },
  head: {
    display: "flex",
    flexDirection: { default: "row", [PHONE]: "column" },
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    minWidth: 0,
  },
  titles: { display: "grid", gap: 3, minWidth: 0 },
  title: { margin: 0, fontSize: { default: 16, [PHONE]: 18 }, fontWeight: { default: 400, [PHONE]: 500 }, lineHeight: 1.25, letterSpacing: "-0.005em" },
  subtitle: { margin: 0, fontSize: { default: 12, [PHONE]: 13 }, color: "#6B6B68", lineHeight: 1.4 },
  actions: { display: "flex", alignItems: "center", gap: 8, flexShrink: 0 },

  pills: { display: "flex", gap: 2, flexWrap: "nowrap", minWidth: 0, padding: 3, borderRadius: 999, backgroundColor: "#ECECEB" },
  pill: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    whiteSpace: "nowrap",
    height: { default: 28, [PHONE]: 40 },
    paddingInline: { default: 12, [PHONE]: 14 },
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,0.82)" },
    color: "#6B6B68",
    fontFamily: "inherit",
    fontSize: { default: 13, [PHONE]: 14 },
    transitionProperty: "background-color, color, transform",
    transitionDuration: "140ms",
    transform: { default: null, ":active": "scale(0.97)" },
  },
  pillOn: { backgroundColor: { default: "#FFFFFF", ":hover": "#FFFFFF" }, color: "#232322", fontWeight: 500 },

  menuWrap: { position: "relative" },
  round: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-grid",
    placeItems: "center",
    flexShrink: 0,
    width: { default: 36, [PHONE]: 44 },
    height: { default: 36, [PHONE]: 44 },
    borderRadius: 999,
    backgroundColor: { default: "#FFFFFF", ":hover": "#F4F4F3" },
    color: "#232322",
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
    transform: { default: null, ":active": "scale(0.97)" },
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
    outline: "none",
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
    outline: "none",
    color: "#232322",
    fontFamily: "inherit",
    fontSize: { default: 13, [PHONE]: 15 },
    textAlign: "left",
  },
  itemLabel: { flex: "1 1 auto", paddingBlock: 6 },

  readout: { display: "flex", alignItems: "center", flexWrap: "wrap", gap: 14, minHeight: 22, fontSize: 12, color: "#6B6B68" },
  readLabel: { color: "#232322", fontWeight: 500 },
  readItem: { display: "inline-flex", alignItems: "center", gap: 6 },
  readVal: { color: "#232322", fontWeight: 500, fontVariantNumeric: "tabular-nums" },
  readHint: { color: "#6B6B68", display: { default: "inline", [PHONE]: "none" } },
  sw: { display: "inline-block", width: 10, height: 10, borderRadius: 3 },
  swFlat: { backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)" },
  swOver: {
    backgroundImage: HATCH,
    backgroundColor: "rgba(35,35,34,0.06)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(35,35,34,0.18)",
    boxSizing: "border-box",
  },
  plot: {
    position: "relative",
    height: { default: 200, [PHONE]: 180 },
    borderRadius: 10,
    touchAction: "pan-y",
    cursor: "crosshair",
    outline: { default: "none", ":focus-visible": "2px solid #E0438F" },
    outlineOffset: 4,
    backgroundImage: "linear-gradient(to top, rgba(0,0,0,0.045) 1px, transparent 1px)",
    backgroundSize: "100% 25%",
  },
  limit: { position: "absolute", left: 0, right: 0, height: 0, borderTopWidth: 1.5, borderTopStyle: "dashed", borderTopColor: "#A6A6A2", zIndex: 1 },
  limitLabel: {
    position: "absolute",
    right: 0,
    bottom: 4,
    fontSize: 11,
    color: "#6B6B68",
    backgroundColor: "rgba(255,255,255,0.75)",
    paddingInline: 6,
    borderRadius: 999,
    whiteSpace: "nowrap",
  },
  bars: { position: "absolute", inset: 0, display: "flex", alignItems: "flex-end", gap: 3 },
  col: { flex: "1 1 0", height: "100%", display: "flex", alignItems: "flex-end", minWidth: 0, transitionProperty: "opacity", transitionDuration: "140ms" },
  colDim: { opacity: 0.4 },
  stack: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    overflow: "hidden",
    transitionProperty: "height",
    transitionDuration: "220ms",
    transitionTimingFunction: "cubic-bezier(.32,.72,0,1)",
  },
  over: {
    flexShrink: 0,
    backgroundImage: HATCH,
    backgroundColor: "rgba(35,35,34,0.07)",
    borderBottomWidth: 1.5,
    borderBottomStyle: "solid",
    borderBottomColor: "rgba(255,255,255,0.85)",
  },
  flat: { flex: "1 1 auto", backgroundImage: "linear-gradient(0deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)" },
  axis: { display: "flex", gap: 3, marginTop: -4 },
  tick: { flex: "1 1 0", minWidth: 0, fontSize: 10, color: "#6B6B68", whiteSpace: "nowrap", overflow: "visible" },
  sr: { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" },
})
