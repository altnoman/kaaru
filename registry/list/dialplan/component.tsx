"use client"

import { useId, useState, type ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, ArrowRight01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

import type { ListItem, ListProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/*
 * A frosted accordion of white rows, the open state by default. A headline count sits above the rows;
 * each row has a gray tile with one sunset dot per thing it counts (gray past the count, rose to
 * tangerine across), a peach count badge on its corner (white when nothing needs doing), the title,
 * its meta and a chevron, or a gray pill button when the row carries an action.
 */
export function List({ title, subtitle, items, lead, action, onAction, onItemAction, defaultOpen = true }: ListProps) {
  return (
    <Accordion title={title} summary={subtitle} defaultOpen={defaultOpen}>
      {lead && (
        <p {...stylex.props(i.headRow)}>
          <Badge>{lead.value}</Badge>
          <span>{lead.label}</span>
        </p>
      )}
      <ul {...stylex.props(i.list)}>
        {items.map((x) => (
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
