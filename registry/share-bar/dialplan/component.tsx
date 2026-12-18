"use client"

import { useEffect, useId, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { MoreHorizontalIcon } from "@hugeicons/core-free-icons"

import type { ShareBarProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/** A slice of the one sunset gradient, so the whole bar reads as one continuous mark. */
function slice(start: number, width: number) {
  const w = Math.max(width, 0.01)
  return {
    backgroundSize: `${(100 / w) * 100}% 100%`,
    backgroundPosition: `${w >= 100 ? 0 : (start / (100 - w)) * 100}% 0`,
  }
}

/**
 * Dialplan's spend card: a frosted white card on a luminous gray canvas, the total in a light numeral
 * with a small "$", one bar cut into rounded segments that share a rose → coral → tangerine gradient,
 * and two columns of rows (swatch, name, share, amount). Hovering a row dims the other segments.
 */
export function ShareBar({ title, subtitle, views, viewsLabel = "Cut", menu, menuLabel = "Spend", onMenu, onPick, totalCaption }: ShareBarProps) {
  const [view, setView] = useState(views[0]?.id ?? "")
  const [hot, setHot] = useState<string | null>(null)
  const cur = views.find((v) => v.id === view) ?? views[0]
  if (!cur) return null
  const sum = cur.parts.reduce((a, p) => a + p.value, 0) || 1
  let x = 0
  const segs = cur.parts.map((p) => {
    const share = (p.value / sum) * 100
    const seg = { ...p, share, start: x }
    x += share
    return seg
  })
  const prefix = /^[^\d\s]/.test(cur.total) ? cur.total[0] : undefined
  const figure = prefix ? cur.total.slice(1) : cur.total

  return (
    <section aria-label={title} {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          <p {...stylex.props(s.subtitle)}>{subtitle}</p>
        </div>
        <div {...stylex.props(s.actions)}>
          {views.length > 1 && (
            <div role="radiogroup" aria-label={viewsLabel} {...stylex.props(s.pills)}>
              {views.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={v.id === cur.id}
                  onClick={() => {
                    setView(v.id)
                    setHot(null)
                  }}
                  {...stylex.props(s.pill, v.id === cur.id && s.pillOn)}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}
          {menu && menu.length > 0 && <Menu label={`${menuLabel} options`} items={menu} onPick={(id) => onMenu?.(id)} />}
        </div>
      </header>

      <span {...stylex.props(s.figWrap)}>
        <span {...stylex.props(s.fig)}>
          {prefix && <span {...stylex.props(s.prefix)}>{prefix}</span>}
          {figure}
        </span>
        {totalCaption && <span {...stylex.props(s.caption)}>{totalCaption}</span>}
      </span>

      <div aria-hidden {...stylex.props(s.bar)}>
        {segs.map((p) => (
          <span
            key={p.label}
            onPointerEnter={() => setHot(p.label)}
            onPointerLeave={() => setHot(null)}
            {...stylex.props(s.seg, hot !== null && hot !== p.label && s.segDim)}
            style={{ width: `${p.share}%`, ...slice(p.start, p.share) }}
          />
        ))}
      </div>

      <ul {...stylex.props(s.parts)}>
        {segs.map((p) => (
          <li key={p.label}>
            <button
              type="button"
              aria-pressed={hot === p.label}
              onClick={() => {
                setHot(hot === p.label ? null : p.label)
                onPick?.(cur.id, p.label)
              }}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHot(p.label)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setHot(null)}
              {...stylex.props(s.part, hot === p.label && s.partHot)}
            >
              <i aria-hidden {...stylex.props(s.sw)} style={slice(p.start, p.share)} />
              <span {...stylex.props(s.partLabel)}>{p.label}</span>
              {p.note && <span {...stylex.props(s.partNote)}>{p.note}</span>}
              <span {...stylex.props(s.partShare)}>{Math.round(p.share)}%</span>
              <span {...stylex.props(s.partVal)}>{p.display}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** The round gray ⋯ and its compact frosted menu. Arrow keys move, Escape closes. */
function Menu({ label, items, onPick }: { label: string; items: NonNullable<ShareBarProps["menu"]>; onPick: (id: string) => void }) {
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
          requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus())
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
              role="menuitem"
              onClick={() => {
                onPick(it.id)
                setOpen(false)
              }}
              {...stylex.props(s.item)}
            >
              {it.icon && <HugeiconsIcon icon={it.icon} size={16} strokeWidth={1.5} aria-hidden />}
              <span {...stylex.props(s.itemLabel)}>
                {it.label}
                {it.detail && <span {...stylex.props(s.itemDetail)}>{it.detail}</span>}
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
    position: "relative",
    boxSizing: "border-box",
    minWidth: 0,
    padding: { default: 20, [PHONE]: 16 },
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.62)",
    backdropFilter: "blur(24px) saturate(1.2)",
    WebkitBackdropFilter: "blur(24px) saturate(1.2)",
    display: "flex",
    flexDirection: "column",
    gap: { default: 16, [PHONE]: 14 },
    color: "#232322",
  },
  head: { display: "flex", flexWrap: { default: "nowrap", [PHONE]: "wrap" }, alignItems: "flex-start", justifyContent: "space-between", gap: 12, minWidth: 0 },
  titles: { display: "grid", gap: 3, minWidth: 0, flex: { default: null, [PHONE]: "1 1 180px" } },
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
  itemLabel: { flex: "1 1 auto", display: "grid", gap: 1, paddingBlock: 6 },
  itemDetail: { fontSize: 12, color: "#6B6B68" },

  figWrap: { display: "inline-grid", gap: 2, minWidth: 0 },
  fig: { fontWeight: 300, fontSize: 40, lineHeight: 1, letterSpacing: "-0.035em", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", color: "#232322" },
  prefix: { fontSize: "0.5em", verticalAlign: "0.55em", marginRight: 2, letterSpacing: 0 },
  caption: { fontSize: 12, color: "#6B6B68", lineHeight: 1.3 },

  bar: { display: "flex", gap: 3, height: { default: 14, [PHONE]: 16 } },
  seg: {
    borderRadius: 4,
    backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)",
    minWidth: 3,
    transitionProperty: "opacity",
    transitionDuration: "140ms",
  },
  segDim: { opacity: 0.3 },
  parts: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: "grid",
    gridTemplateColumns: { default: "repeat(2, minmax(0, 1fr))", [PHONE]: "minmax(0, 1fr)" },
    columnGap: 20,
    borderRadius: { default: 0, [PHONE]: 14 },
    backgroundColor: { default: "transparent", [PHONE]: "#FFFFFF" },
    overflow: { default: "visible", [PHONE]: "hidden" },
  },
  part: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: 10,
    minHeight: { default: 40, [PHONE]: 48 },
    paddingInline: { default: 6, [PHONE]: 14 },
    borderRadius: { default: 10, [PHONE]: 0 },
    borderBottomWidth: { default: 0, [PHONE]: 1 },
    borderBottomStyle: "solid",
    borderBottomColor: "rgba(0,0,0,0.045)",
    backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,0.82)" },
    color: "#232322",
    fontFamily: "inherit",
    textAlign: "left",
  },
  partHot: { backgroundColor: { default: "#FFFFFF", ":hover": "#FFFFFF" } },
  sw: {
    display: "inline-block",
    width: 10,
    height: 10,
    borderRadius: 3,
    backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)",
    flexShrink: 0,
  },
  partLabel: { fontSize: 13, flex: "1 0 auto", maxWidth: "60%", minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  partNote: {
    flex: "0 1 auto",
    minWidth: 0,
    overflow: "hidden",
    textOverflow: "ellipsis",
    fontSize: 11,
    color: "#6B6B68",
    whiteSpace: "nowrap",
    display: { default: "inline", "@media (max-width: 1360px)": "none", [PHONE]: "inline" } },
  partShare: { fontSize: 12, color: "#6B6B68", fontVariantNumeric: "tabular-nums", width: 36, textAlign: "right" },
  partVal: { fontSize: 13, fontVariantNumeric: "tabular-nums", width: 64, textAlign: "right" },
})
