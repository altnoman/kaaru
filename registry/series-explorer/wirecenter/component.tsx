"use client"

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { MoreHorizontalIcon } from "@hugeicons/core-free-icons"

import type { SeriesExplorerProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const REDUCE = "@media (prefers-reduced-motion: reduce)"
const BLUR = "blur(20px)"
/** One hue a series, in order: mint, periwinkle, peach, then the page's pink, sky and sand. */
const HUES = ["#86E3BC", "#A3AAFF", "#FFB68E", "#F3B6DF", "#93D4F5", "#E7DCC8"]

const int = new Intl.NumberFormat("en-US")
const fmtInt = (n: number) => int.format(Math.round(n))

/** Scrub by pointer or arrow keys; a mouse leaving lets go, a touch keeps its pick. */
function useScrub(count: number) {
  const [index, setIndex] = useState<number | null>(null)
  const pick = (clientX: number, rect: DOMRect) => {
    const slot = rect.width / count
    setIndex(Math.max(0, Math.min(count - 1, Math.floor((clientX - rect.left) / slot))))
  }
  const keys = (e: ReactKeyboardEvent) => {
    if (e.key === "ArrowRight") setIndex((v) => Math.min(count - 1, (v ?? -1) + 1))
    if (e.key === "ArrowLeft") setIndex((v) => Math.max(0, (v ?? count) - 1))
  }
  const leave = (e: ReactPointerEvent) => {
    if (e.pointerType === "mouse") setIndex(null)
  }
  return { index, setIndex, pick, keys, leave }
}

/**
 * A voice note's waveform on a sage glass tile: one capsule per slot, mirrored on a dotted center
 * line, white at the line and the series' hue toward the edges. The series totals are the tabs; the
 * busiest slot carries a lime cap and a lime key in the readout. No brush: the window is always all
 * the points.
 */
export function SeriesExplorer({
  title,
  subtitle,
  rangeLabel,
  series,
  points,
  value,
  onChange,
  tabsLabel = "Series",
  labels,
  menu,
  menuLabel,
  onMenu,
}: SeriesExplorerProps) {
  const uid = useId()
  const [own, setOwn] = useState(series[0]?.id ?? "")
  const current = value ?? own
  const si = Math.max(0, series.findIndex((s) => s.id === current))
  const n = points.length
  const scrub = useScrub(Math.max(1, n))
  const per = series.map((_, k) => points.map((p) => p.values[k] ?? 0))
  const totals = per.map((v) => v.reduce((a, b) => a + b, 0))
  const vals = per[si] ?? []
  const max = Math.max(1, ...vals)
  const peak = vals.length ? vals.indexOf(Math.max(...vals)) : 0
  const pick = scrub.index !== null && scrub.index < n ? scrub.index : null
  const labelEvery = Math.max(1, Math.ceil(n / 4))
  const unit = series[si]?.unit
  const shown = pick ?? peak
  const per_ = n <= 7 ? 9 : n <= 13 ? 5 : 3
  const offsets = Array.from({ length: per_ }, (_, k) => (k - (per_ - 1) / 2) / per_)
  const hue = HUES[si % HUES.length]
  const name = series[si]?.label ?? ""
  const keysHint = labels?.keysHint ?? "Use the left and right arrow keys to read each point."

  const choose = (id: string) => {
    setOwn(id)
    onChange?.(id)
    scrub.setIndex(null)
  }

  return (
    <section aria-labelledby={`${uid}-h`} {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 id={`${uid}-h`} {...stylex.props(s.title)}>
            {title}
          </h2>
          <p {...stylex.props(s.lede)}>
            {subtitle}
            {rangeLabel ? ` · ${rangeLabel}` : ""}
          </p>
        </div>
        {menu && menu.length > 0 && (
          <div {...stylex.props(s.tools)}>
            <TileMenu label={`${menuLabel ?? title} options`} items={menu} onSelect={(id) => onMenu?.(id)} />
          </div>
        )}
      </header>
      <div {...stylex.props(s.top)}>
        <div role="radiogroup" aria-label={tabsLabel} {...stylex.props(s.tabs, s.cols(series.length, Math.min(series.length, 3)))}>
          {series.map((ser, k) => {
            const on = k === si
            const h = HUES[k % HUES.length]
            return (
              <button
                key={ser.id}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={on ? 0 : -1}
                onClick={() => choose(ser.id)}
                onKeyDown={(e) => {
                  const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0
                  if (!d) return
                  e.preventDefault()
                  const next = series[(k + d + series.length) % series.length]
                  choose(next.id)
                  const group = e.currentTarget.parentElement
                  requestAnimationFrame(() => group?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus())
                }}
                {...stylex.props(s.tab, on && s.tabOn)}
              >
                <span {...stylex.props(s.tabName)}>
                  <span aria-hidden {...stylex.props(s.tabMark, s.markHue(h, on ? h : "transparent"))} />
                  <span {...stylex.props(s.full)}>{ser.label}</span>
                  <span {...stylex.props(s.short)}>{ser.tab ?? ser.label}</span>
                </span>
                <span {...stylex.props(s.tabVal)}>{fmtInt(totals[k] ?? 0)}</span>
              </button>
            )
          })}
        </div>
        {n > 0 && (
          <p aria-live="polite" {...stylex.props(s.read)}>
            <span {...stylex.props(s.readKey)}>
              {pick === null && <span aria-hidden {...stylex.props(s.peakKey)} />}
              {pick === null ? (labels?.peak ?? "Busiest day") : points[pick].label}
            </span>
            <span {...stylex.props(s.readVal)}>
              {fmtInt(vals[shown] ?? 0)}
              {unit && (
                <>
                  {" "}
                  <span {...stylex.props(s.readUnit)}>{unit}</span>
                </>
              )}
            </span>
            {pick === null && <span {...stylex.props(s.readKey)}>{points[peak].label}</span>}
          </p>
        )}
      </div>
      <div
        role="group"
        tabIndex={0}
        aria-label={`${name}. ${keysHint}`}
        onKeyDown={scrub.keys}
        onPointerDown={(e) => scrub.pick(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerMove={(e) => (e.pointerType === "mouse" || e.buttons) && scrub.pick(e.clientX, e.currentTarget.getBoundingClientRect())}
        onPointerLeave={scrub.leave}
        {...stylex.props(s.wave)}
      >
        <span aria-hidden {...stylex.props(s.mid)} />
        {vals.map((v, i) => (
          <span key={`${points[i].label}-${i}`} aria-hidden {...stylex.props(s.slot)}>
            {offsets.map((o) => {
              // The middle capsule is the slot's value; the ones beside it ease toward the neighbors.
              const j = o < 0 ? Math.max(0, i - 1) : Math.min(vals.length - 1, i + 1)
              const t = (1 - Math.cos(Math.abs(o) * Math.PI)) / 2
              const u = v + (vals[j] - v) * t
              return (
                <span
                  key={o}
                  {...stylex.props(
                    s.bar,
                    s.tint(hue),
                    s.h(Math.max(5, (u / max) * 100)),
                    pick !== null && i !== pick && s.barDim,
                    i === pick && s.barOn,
                    pick === null && o === 0 && i === peak && s.barPeak,
                  )}
                />
              )
            })}
          </span>
        ))}
      </div>
      <div aria-hidden {...stylex.props(s.axis)}>
        {points.map((p, i) => (
          <span
            key={`${p.label}-${i}`}
            {...stylex.props(
              s.tick,
              s.tickAt(((i + 0.5) / n) * 100),
              (i % labelEvery !== 0 && i !== n - 1) || (i !== n - 1 && n - 1 - i < labelEvery)
                ? s.tickHide
                : i % (labelEvery * 2) !== 0 && i !== n - 1
                  ? s.tickPhoneHide
                  : null,
            )}
          >
            {p.label}
          </span>
        ))}
      </div>
      <div {...stylex.props(s.sr)}>
        <table>
          <caption>
            {name}
            {rangeLabel ? `, ${rangeLabel}` : ""}
          </caption>
          <tbody>
            {points.map((p, i) => (
              <tr key={`${p.label}-${i}`}>
                <th scope="row">{p.label}</th>
                <td>{fmtInt(vals[i] ?? 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/** The ⋯ menu on a tile: a dark-wash round button, a smoked panel under it. */
function TileMenu({ label, items, onSelect }: { label: string; items: { id: string; label: string }[]; onSelect: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()
  const close = useCallback(() => setOpen(false), [])
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (!btn.current?.contains(t) && !panel.current?.contains(t)) close()
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open, close])
  const toggle = () => {
    setOpen((o) => !o)
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus())
  }
  const onKey = (e: ReactKeyboardEvent) => {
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
    <div {...stylex.props(m.wrap)}>
      <button
        ref={btn}
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={toggle}
        {...stylex.props(m.trigger)}
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} size={18} />
      </button>
      {open && (
        <div ref={panel} id={id} role="menu" aria-label={label} onKeyDown={onKey} {...stylex.props(m.panel)}>
          {items.map((it) => (
            <button
              key={it.id}
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                onSelect(it.id)
                setOpen(false)
                btn.current?.focus()
              }}
              {...stylex.props(m.item)}
            >
              <span>{it.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const m = stylex.create({
  wrap: { position: "relative", display: "inline-flex" },
  trigger: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    borderRadius: 999,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    position: "relative",
    width: 32,
    height: 32,
    padding: 0,
    backgroundColor: { default: "rgba(8,14,18,.28)", ":hover": "rgba(8,14,18,.40)" },
    backdropFilter: BLUR,
    WebkitBackdropFilter: BLUR,
    color: "#FFFFFF",
    transition: "background-color 140ms, transform 140ms",
    ":active": { transform: "scale(.95)" },
    "::after": { content: '""', position: "absolute", inset: -4 },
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
    WebkitBackdropFilter: "blur(24px)",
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
    outline: { ":focus-visible": "none" },
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 44,
    paddingInline: 12,
    borderRadius: 12,
    textAlign: "left",
    fontFamily: "inherit",
    fontSize: 14,
    color: "#F3F5F6",
  },
})

const s = stylex.create({
  card: {
    position: "relative",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: 14,
    minWidth: 0,
    flexGrow: 1,
    padding: { default: 20, [PHONE]: 18 },
    borderRadius: { default: 28, [PHONE]: 22 },
    overflow: "hidden",
    isolation: "isolate",
    backdropFilter: "blur(32px)",
    WebkitBackdropFilter: "blur(32px)",
    color: "#FFFFFF",
    backgroundColor: "rgba(225,240,232,.17)",
    backgroundImage:
      "radial-gradient(46% 42% at 100% 0%, rgba(190,225,208,.20) 0%, transparent 100%), linear-gradient(160deg, rgba(225,240,232,.17) 0%, rgba(225,240,232,.12) 70%, rgba(225,240,232,.17) 100%)",
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minWidth: 0 },
  titles: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.3, color: "inherit", letterSpacing: "-0.005em" },
  lede: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "rgba(255,255,255,.85)" },
  tools: { display: "flex", alignItems: "center", gap: 6, flexShrink: 0 },
  top: {
    display: "flex",
    flexDirection: { default: "row", [PHONE]: "column" },
    alignItems: { default: "flex-end", [PHONE]: "stretch" },
    justifyContent: "space-between",
    gap: { default: 16, [PHONE]: 12 },
  },
  tabs: { display: "grid", gap: 4, marginLeft: -10, minWidth: 0 },
  // Desktop: one auto column a series. Phone: three equal columns, wrapping past three series.
  cols: (n: number, phone: number) => ({
    gridTemplateColumns: {
      default: `repeat(${n}, auto)`,
      [PHONE]: `repeat(${phone}, minmax(0, 1fr))`,
    },
  }),
  tab: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 2,
    minWidth: 0,
    paddingBlock: 8,
    paddingInline: 10,
    borderRadius: 14,
    textAlign: "left",
    fontFamily: "inherit",
    color: "rgba(255,255,255,.85)",
    backgroundColor: { default: "transparent", ":hover": "rgba(8,14,18,.28)" },
    transition: "background-color .15s, color .15s",
  },
  tabOn: { color: "#FFFFFF", backgroundColor: { default: "rgba(8,14,18,.28)", ":hover": "rgba(8,14,18,.40)" } },
  tabName: { display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, whiteSpace: "nowrap", maxWidth: "100%", overflow: "hidden" },
  tabMark: { width: 6, height: 6, borderRadius: 999, flexShrink: 0, borderWidth: 1.5, borderStyle: "solid", borderColor: "currentColor" },
  markHue: (c: string, fill: string) => ({ borderColor: c, backgroundColor: fill }),
  full: { display: { default: "inline", [PHONE]: "none" } },
  short: { display: { default: "none", [PHONE]: "inline" }, overflow: "hidden", textOverflow: "ellipsis" },
  tabVal: {
    fontFamily: "var(--font-urbanist), Urbanist, var(--font-inter), ui-sans-serif, system-ui, sans-serif",
    fontSize: { default: 30, [PHONE]: 22 },
    fontWeight: 300,
    lineHeight: 1.1,
    letterSpacing: "-0.02em",
    fontVariantNumeric: "tabular-nums",
    color: "inherit",
  },
  read: {
    margin: 0,
    display: "flex",
    flexDirection: { default: "column", [PHONE]: "row" },
    alignItems: { default: "flex-end", [PHONE]: "baseline" },
    gap: { default: 0, [PHONE]: 8 },
    flexWrap: "wrap",
    paddingBottom: { default: 8, [PHONE]: 0 },
    minHeight: 44,
  },
  readKey: { fontSize: 12, color: "rgba(255,255,255,.85)", whiteSpace: "nowrap" },
  readVal: { fontSize: 15, fontWeight: 600, color: "#FFFFFF", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  readUnit: { fontWeight: 400, color: "rgba(255,255,255,.85)" },
  wave: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    height: { default: 104, [PHONE]: 120 },
    touchAction: "pan-y",
    cursor: "crosshair",
    borderRadius: 14,
    outlineOffset: 4,
  },
  mid: {
    position: "absolute",
    left: 0,
    right: 0,
    top: "50%",
    height: 0,
    borderTopWidth: 1.5,
    borderTopStyle: "dotted",
    borderTopColor: "rgba(255,255,255,.34)",
    pointerEvents: "none",
  },
  slot: {
    position: "relative",
    flexGrow: 1,
    flexBasis: 0,
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-evenly",
    pointerEvents: "none",
  },
  bar: {
    position: "relative",
    width: "min(5px, 22%)",
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    backgroundSize: { default: "100% 104px", [PHONE]: "100% 120px" },
    backgroundPosition: "center",
    backgroundRepeat: "no-repeat",
    opacity: 0.92,
    transition: { default: "height .35s cubic-bezier(.2,.8,.2,1), opacity .15s", [REDUCE]: "none" },
  },
  h: (pct: number) => ({ height: `${pct}%` }),
  // A VU meter: one gradient the height of the whole wave, centered on every capsule. White at the
  // center line, the series' hue toward the edges, so only the busy slots reach their color.
  tint: (c: string) => ({
    backgroundImage: `linear-gradient(180deg, ${c} 0%, ${c} 14%, color-mix(in oklab, ${c} 65%, #fff) 32%, #fff 50%, color-mix(in oklab, ${c} 65%, #fff) 68%, ${c} 86%, ${c} 100%)`,
  }),
  barDim: { opacity: 0.3 },
  barOn: { opacity: 1 },
  barPeak: { backgroundImage: "none", backgroundColor: "#E3E65A", opacity: 1 },
  peakKey: {
    display: "inline-block",
    width: 4,
    height: 12,
    marginRight: 6,
    verticalAlign: "-1px",
    borderRadius: 999,
    backgroundColor: "#E3E65A",
  },
  axis: { position: "relative", height: 16, marginTop: -4 },
  tick: {
    position: "absolute",
    transform: { default: "translateX(-50%)", ":first-child": "none", ":last-child": "translateX(-100%)" },
    fontSize: 11,
    color: "rgba(255,255,255,.85)",
    whiteSpace: "nowrap",
  },
  tickAt: (x: number) => ({ left: `${x}%` }),
  tickHide: { display: "none" },
  tickPhoneHide: { display: { default: null, [PHONE]: "none" } },
  sr: { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap", top: 0, left: 0 },
})
