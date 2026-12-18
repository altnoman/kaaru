"use client"

import { useEffect, useId, useRef, useState, type ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, ArrowRight01Icon, ArrowUpDownIcon, ArrowUpRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import type { ListItem, ListProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

type Sort = "urgency" | "count" | "name"

const SORTS: { id: Sort; label: string }[] = [
  { id: "urgency", label: "Most urgent first" },
  { id: "count", label: "Most numbers first" },
  { id: "name", label: "By country" },
]

/** What a row's title names after its id, e.g. "Germany" in "PR-20871 · Germany". */
const place = (x: ListItem) => x.title.split(" · ").slice(-1)[0]

/*
 * The porting accordion: a gray segmented filter (All plus one pill per group, the picked one lifted to
 * white) and a round sort button with its menu, then white rows. Each row has a tile of sunset dots for
 * its count with a count badge, the title, meta and a gray note line, and a gray pill button when it
 * waits on you. A text link at the foot starts a new one.
 */
export function List({ title, subtitle, items, action, onAction, onItemAction, groupsLabel = "Show", defaultOpen = true }: ListProps) {
  const groups = [...new Set(items.map((x) => x.group).filter((g): g is string => Boolean(g)))]
  const [filter, setFilter] = useState("all")
  const [sort, setSort] = useState<Sort>("urgency")
  const rows = items
    .map((x, k) => ({ x, k }))
    .filter(({ x }) => filter === "all" || x.group === filter)
    .sort((p, q) => {
      if (sort === "count") return (q.x.count ?? 0) - (p.x.count ?? 0)
      if (sort === "name") return place(p.x).localeCompare(place(q.x))
      return p.k - q.k
    })
  return (
    <Accordion title={title} summary={subtitle} defaultOpen={defaultOpen}>
      <div {...stylex.props(p.toolbar)}>
        {groups.length > 0 ? (
          <div role="radiogroup" aria-label={groupsLabel} {...stylex.props(p.pills)}>
            {[{ id: "all", label: "All" }, ...groups.map((g) => ({ id: g, label: g }))].map((o) => {
              const on = o.id === filter
              return (
                <button key={o.id} type="button" role="radio" aria-checked={on} onClick={() => setFilter(o.id)} {...stylex.props(p.pill, on && p.pillOn)}>
                  {o.label}
                </button>
              )
            })}
          </div>
        ) : (
          <span />
        )}
        <SortMenu value={sort} onChange={setSort} label={`Sort ${title.toLowerCase()}`} />
      </div>
      <ul {...stylex.props(i.list)}>
        {rows.map(({ x }) => (
          <li key={x.id}>
            <Item item={x} onOpen={onItemAction} />
          </li>
        ))}
      </ul>
      {action && (
        <div {...stylex.props(i.after)}>
          <button type="button" onClick={onAction} {...stylex.props(i.text)}>
            {action}
          </button>
        </div>
      )}
    </Accordion>
  )
}

/** A round white button that drops a compact menu of sort orders, the current one checked. */
function SortMenu({ value, onChange, label }: { value: Sort; onChange: (v: Sort) => void; label: string }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const wrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const out = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false)
    }
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("pointerdown", out)
    document.addEventListener("keydown", key)
    return () => {
      document.removeEventListener("pointerdown", out)
      document.removeEventListener("keydown", key)
    }
  }, [open])
  return (
    <div ref={wrap} {...stylex.props(p.wrap)}>
      <button type="button" aria-label={label} title={label} aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} {...stylex.props(p.round)}>
        <HugeiconsIcon icon={ArrowUpDownIcon} size={18} strokeWidth={1.6} aria-hidden />
      </button>
      {open && (
        <div id={id} role="menu" aria-label={label} {...stylex.props(p.menu)}>
          {SORTS.map((o) => (
            <button
              key={o.id}
              type="button"
              role="menuitemradio"
              aria-checked={o.id === value}
              onClick={() => {
                onChange(o.id)
                setOpen(false)
              }}
              {...stylex.props(p.menuItem)}
            >
              <span {...stylex.props(p.menuLabel)}>{o.label}</span>
              {o.id === value && <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={1.6} aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const p = stylex.create({
  toolbar: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, paddingInline: 4 },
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
  wrap: { position: "relative" },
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
    display: "grid",
  },
  menuItem: {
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
  menuLabel: { flex: "1 1 auto", paddingBlock: 6 },
})

/** The frosted accordion card: its header row opens and closes the list. */
function Accordion({ title, summary, defaultOpen, children }: { title: string; summary: string; defaultOpen: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  return (
    <section aria-labelledby={`${id}-h`} {...stylex.props(a.acc)}>
      <h2 id={`${id}-h`} {...stylex.props(a.accH)}>
        <button type="button" aria-expanded={open} aria-controls={`${id}-p`} onClick={() => setOpen((v) => !v)} {...stylex.props(a.accBtn)}>
          <span {...stylex.props(a.accTitles)}>
            <span {...stylex.props(a.accTitle)}>{title}</span>
            <span {...stylex.props(a.accSub)}>{summary}</span>
          </span>
          <span aria-hidden {...stylex.props(a.chev, open && a.chevOpen)}>
            <HugeiconsIcon icon={ArrowDown01Icon} size={18} strokeWidth={1.6} />
          </span>
        </button>
      </h2>
      <div id={`${id}-p`} hidden={!open} {...stylex.props(a.accBody, !open && a.accBodyClosed)}>
        {children}
      </div>
    </section>
  )
}

const a = stylex.create({
  acc: { borderRadius: 20, backgroundColor: "rgba(255,255,255,0.62)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", minWidth: 0, width: "100%", color: "#232322" },
  accH: { margin: 0, fontSize: "inherit", fontWeight: "inherit" },
  accBtn: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 72,
    paddingInline: { default: 20, [PHONE]: 16 },
    paddingBlock: 14,
    backgroundColor: "transparent",
    color: "#232322",
    fontFamily: "inherit",
    textAlign: "left",
    borderRadius: 20,
  },
  accTitles: { display: "grid", gap: 3, minWidth: 0 },
  accTitle: { fontSize: { default: 16, [PHONE]: 18 }, fontWeight: { default: 400, [PHONE]: 500 } },
  accSub: { fontSize: { default: 12, [PHONE]: 13 }, color: "#6B6B68" },
  chev: { display: "grid", placeItems: "center", width: 32, height: 32, borderRadius: 999, color: "#6B6B68", transitionProperty: "transform", transitionDuration: "220ms", flexShrink: 0 },
  chevOpen: { transform: "rotate(180deg)" },
  accBodyClosed: { display: "none" },
  accBody: { paddingInline: 8, paddingBottom: 8, display: "grid", gap: 10 },
})

/** The warm count badge that sits on a thumbnail; white when quiet. */
function Badge({ children, quiet = false }: { children: ReactNode; quiet?: boolean }) {
  return <span {...stylex.props(i.badge, quiet && i.badgeQuiet)}>{children}</span>
}

const STOPS: [number, [number, number, number]][] = [
  [0, [0xe0, 0x43, 0x8f]],
  [0.55, [0xf2, 0x55, 0x6a]],
  [1, [0xf7, 0x71, 0x2b]],
]

/** A color along the sunset, 0 → 1. */
function dataColor(t: number) {
  const x = Math.max(0, Math.min(1, t))
  const k = x <= STOPS[1][0] ? 0 : 1
  const [p, ca] = STOPS[k]
  const [q, cb] = STOPS[k + 1]
  const u = (x - p) / (q - p)
  const c = ca.map((v, j) => Math.round(v + (cb[j] - v) * u))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}

/** One dot per thing, stacked from the bottom like pallets; past the grid, it's full. */
function Dots({ n }: { n: number }) {
  const W = 64
  const H = 52
  const box = { x: 8, y: 8, w: W - 16, h: H - 16 }
  const step = 7
  const cols = Math.floor(box.w / step) + 1
  const rows = Math.floor(box.h / step) + 1
  const x0 = box.x + (box.w - (cols - 1) * step) / 2
  const y1 = box.y + box.h - (box.h - (rows - 1) * step) / 2
  const filled = Math.min(n, cols * rows)
  const cells = []
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const k = r * cols + c
      const on = k < filled
      cells.push(
        <circle
          key={k}
          cx={x0 + c * step}
          cy={y1 - r * step}
          r={on ? 2.3 : 1.6}
          fill={on ? dataColor(c / Math.max(1, cols - 1)) : "rgba(35,35,34,0.13)"}
          style={on ? { animationDelay: `${Math.min(k, 60) * 9}ms` } : undefined}
          {...stylex.props(on && i.pop)}
        />,
      )
    }
  return (
    <svg aria-hidden viewBox={`0 0 ${W} ${H}`} width={W} height={H} {...stylex.props(i.svg)}>
      <g>{cells}</g>
    </svg>
  )
}

const quietTone = (t: ListItem["tone"]) => t === undefined || t === "positive" || t === "neutral"

/** A row: a tile with a picture of the count (or an icon) and a count badge, a title, meta and a trailing control. */
function Item({ item, onOpen }: { item: ListItem; onOpen?: (id: string) => void }) {
  const hasCount = item.count !== undefined
  return (
    <div {...stylex.props(i.item)}>
      <button type="button" onClick={() => onOpen?.(item.id)} {...stylex.props(i.itemMain)}>
        <span {...stylex.props(i.tile, hasCount && i.tilePic)}>
          {hasCount ? <Dots n={item.count ?? 0} /> : <HugeiconsIcon icon={item.icon ?? ArrowUpRight01Icon} size={22} strokeWidth={1.6} aria-hidden />}
          {hasCount && (
            <span {...stylex.props(i.tileBadge)}>
              <Badge quiet={quietTone(item.tone) || !item.count}>{int.format(item.count ?? 0)}</Badge>
            </span>
          )}
        </span>
        <span {...stylex.props(i.itemText)}>
          <span {...stylex.props(i.itemTitle)}>{item.title}</span>
          <span {...stylex.props(i.itemMeta)}>{item.meta}</span>
          {item.detail && <span {...stylex.props(i.itemSub)}>{item.detail}</span>}
        </span>
        {!item.action && (
          <span aria-hidden {...stylex.props(i.itemChev)}>
            <HugeiconsIcon icon={ArrowRight01Icon} size={16} strokeWidth={1.6} />
          </span>
        )}
      </button>
      {item.action && (
        <div {...stylex.props(i.itemTrail)}>
          <button type="button" onClick={() => onOpen?.(item.id)} {...stylex.props(i.quiet)}>
            {item.action}
          </button>
        </div>
      )}
    </div>
  )
}

const int = new Intl.NumberFormat("en-US")

const pop = stylex.keyframes({ from: { opacity: 0, transform: "scale(0.2)" }, to: { opacity: 1, transform: "scale(1)" } })

const i = stylex.create({
  list: { display: "grid", gap: 6, margin: 0, padding: 0, listStyle: "none" },
  item: { display: "flex", alignItems: "center", gap: 8, borderRadius: 14, backgroundColor: "#FFFFFF", paddingRight: 10, minWidth: 0 },
  itemMain: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    flex: "1 1 auto",
    minWidth: 0,
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: 10,
    borderRadius: 14,
    backgroundColor: { default: "transparent", ":active": "#F4F4F3" },
    color: "#232322",
    fontFamily: "inherit",
    textAlign: "left",
  },
  tile: {
    position: "relative",
    display: "grid",
    placeItems: "center",
    width: { default: 64, [PHONE]: 52 },
    height: { default: 52, [PHONE]: 48 },
    borderRadius: 10,
    backgroundColor: "#F4F4F3",
    flexShrink: 0,
    color: "#232322",
  },
  tilePic: { placeItems: "stretch", overflow: "visible" },
  tileBadge: { position: "absolute", top: -6, right: -8 },
  svg: { display: "block", overflow: "visible", width: "100%", height: "100%" },
  pop: { transformBox: "fill-box", transformOrigin: "center", animationName: pop, animationDuration: "420ms", animationTimingFunction: "cubic-bezier(.32,.72,0,1)", animationFillMode: "both" },
  itemText: { display: "grid", gap: 3, minWidth: 0, flex: "1 1 auto" },
  itemTitle: { fontSize: { default: 14, [PHONE]: 15 }, lineHeight: 1.3 },
  itemMeta: { fontSize: { default: 12, [PHONE]: 13 }, color: "#6B6B68", lineHeight: 1.35 },
  itemSub: { fontSize: { default: 11, [PHONE]: 12 }, color: "#6B6B68", lineHeight: 1.35 },
  itemChev: { display: "grid", color: "#6B6B68", flexShrink: 0 },
  itemTrail: { flexShrink: 0 },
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
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
    transform: { default: null, ":active": "scale(0.97)" },
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 26,
    height: 20,
    paddingInline: 7,
    borderRadius: 999,
    backgroundColor: "#FDE3D3",
    color: "#232322",
    fontSize: 11,
    fontWeight: 500,
    fontVariantNumeric: "tabular-nums",
    lineHeight: 1,
    boxSizing: "border-box",
  },
  badgeQuiet: { backgroundColor: "#FFFFFF", color: "#6B6B68" },
  headRow: { display: "flex", alignItems: "center", gap: 10, paddingInline: 12, margin: 0, fontSize: 13 },
  after: { paddingInline: 12, paddingBottom: 6 },
  text: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    cursor: "pointer",
    color: "#232322",
    fontFamily: "inherit",
    fontSize: { default: 13, [PHONE]: 14 },
    textDecorationLine: "underline",
    textDecorationColor: { default: "#A6A6A2", ":hover": "#232322" },
    textUnderlineOffset: "3px",
    whiteSpace: "nowrap",
    minHeight: { default: 24, [PHONE]: 44 },
  },
})
