"use client"

import { useEffect, useId, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { MoreHorizontalIcon } from "@hugeicons/core-free-icons"

import type { ListItem, ListProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/** State by fill vs outline, never a traffic-light hue: stop is filled deep sage, watch a lime core in a sage ring. */
function markFor(tone: ListItem["tone"]) {
  if (tone === "critical") return "stop" as const
  if (tone === "positive") return "live" as const
  if (tone === "neutral") return "off" as const
  return "watch" as const
}

/**
 * Most urgent first, one sentence each, on a white card. A row is a soft tinted button: a status dot,
 * the title in semibold, and under it the one thing to do (urgent rows lead with "Urgent ·"). Each
 * row carries a round ⋯ at its end for snoozing or muting.
 */
export function List({ title, subtitle, items, action, onAction, onItemAction, footnote, itemMenu, onItemMenu }: ListProps) {
  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          <p {...stylex.props(s.lede)}>{subtitle}</p>
        </div>
      </header>
      <ul {...stylex.props(s.list)}>
        {items.map((a) => {
          const urgent = a.tone === "critical"
          const menu = itemMenu && itemMenu.length > 0
          return (
            <li key={a.id} {...stylex.props(s.item)}>
              <button type="button" onClick={() => onItemAction?.(a.id)} aria-haspopup="dialog" {...stylex.props(s.row, !menu && s.rowNoMenu)}>
                <span {...stylex.props(s.mark)}>
                  <span aria-hidden {...stylex.props(s.dot, s[markFor(a.tone)])} />
                </span>
                <span {...stylex.props(s.texts)}>
                  <span {...stylex.props(s.rowTitle)}>{a.title}</span>
                  <span {...stylex.props(s.action)}>
                    {urgent && <span {...stylex.props(s.urgent)}>Urgent · </span>}
                    {a.action ?? a.meta}
                  </span>
                </span>
              </button>
              {menu && (
                <span {...stylex.props(s.menu)}>
                  <RowMenu label={`More for: ${a.title}`} options={itemMenu} onPick={(o) => onItemMenu?.(a.id, o)} />
                </span>
              )}
            </li>
          )
        })}
      </ul>
      {(footnote || action) && (
        <p {...stylex.props(s.foot)}>
          {footnote}
          {footnote && action ? " " : ""}
          {action && (
            <button type="button" onClick={onAction} {...stylex.props(s.undo)}>
              {action}
            </button>
          )}
        </p>
      )}
    </section>
  )
}

const s = stylex.create({
  card: {
    boxSizing: "border-box",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: 8,
    minWidth: 0,
    width: "100%",
    padding: { default: 20, [PHONE]: 18 },
    borderRadius: { default: 28, [PHONE]: 22 },
    isolation: "isolate",
    backdropFilter: "blur(32px)",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E0E5E1",
    color: "#10161A",
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minWidth: 0 },
  titles: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.3, color: "#10161A", letterSpacing: "-0.005em" },
  lede: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#535C57" },
  list: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" },
  item: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    borderBottomWidth: { default: 1, ":last-child": 0 },
    borderBottomStyle: "solid",
    borderBottomColor: "#ECEFEC",
  },
  row: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: { default: "transparent", ":hover": "#F1F4F1" },
    cursor: "pointer",
    display: "flex",
    alignItems: "flex-start",
    gap: 12,
    width: "100%",
    minHeight: 56,
    paddingBlock: 11,
    paddingLeft: 8,
    paddingRight: 44,
    marginInline: -8,
    borderRadius: 16,
    textAlign: "left",
    fontFamily: "inherit",
    lineHeight: "inherit",
    color: "#10161A",
    transition: "background-color 140ms",
    outline: { ":focus-visible": "2px solid #10161A" },
    outlineOffset: -2,
  },
  rowNoMenu: { paddingRight: 8 },
  mark: { paddingTop: 5, display: "flex" },
  dot: { boxSizing: "border-box", display: "inline-block", width: 10, height: 10, borderRadius: 999, flexShrink: 0 },
  live: { backgroundColor: "#E3E65A" },
  watch: { backgroundColor: "#E3E65A", borderWidth: 2.5, borderStyle: "solid", borderColor: "#4E7E6B" },
  stop: { backgroundColor: "#2E544E" },
  off: { backgroundColor: "transparent", borderWidth: 1.5, borderStyle: "solid", borderColor: "#8A938D" },
  texts: { display: "flex", flexDirection: "column", gap: 3, minWidth: 0, flexGrow: 1 },
  rowTitle: { fontSize: 14, fontWeight: 600, lineHeight: 1.35, textWrap: "pretty" },
  action: { fontSize: 13, color: "#535C57" },
  urgent: { color: "#10161A", fontWeight: 600 },
  menu: { position: "absolute", right: 0, top: 10 },
  foot: { margin: 0, fontSize: 13, color: "#535C57", paddingTop: 4 },
  undo: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    minHeight: 32,
    cursor: "pointer",
    fontFamily: "inherit",
    lineHeight: "inherit",
    fontWeight: 600,
    color: "#10161A",
    textDecorationLine: "underline",
    textUnderlineOffset: 3,
    fontSize: 13,
  },
})

/* ── ⋯ menu: a round light button that drops a white panel with one hairline ── */
type MenuOption = { id: string; label: string; detail?: string }

function RowMenu({ label, options, onPick }: { label: string; options: MenuOption[]; onPick: (optionId: string) => void }) {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (!btn.current?.contains(t) && !panel.current?.contains(t)) setOpen(false)
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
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
    <div {...stylex.props(mn.wrap)}>
      <button
        ref={btn}
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={toggle}
        {...stylex.props(mn.trigger)}
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} size={18} strokeWidth={1.6} aria-hidden />
      </button>
      {open && (
        <div ref={panel} id={id} role="menu" aria-label={label} onKeyDown={onKey} {...stylex.props(mn.panel)}>
          {options.map((it) => (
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
              {...stylex.props(mn.item)}
            >
              <span {...stylex.props(mn.texts)}>
                <span>{it.label}</span>
                {it.detail && <span {...stylex.props(mn.detail)}>{it.detail}</span>}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const mn = stylex.create({
  wrap: { position: "relative", display: "inline-flex" },
  trigger: {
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
    backgroundColor: { default: "rgba(16,22,26,.05)", ":hover": "rgba(16,22,26,.09)" },
    backdropFilter: "blur(20px)",
    color: "#10161A",
    transition: "background-color 140ms, transform 140ms",
    transform: { default: null, ":active": "scale(.95)" },
    outline: { ":focus-visible": "2px solid #10161A" },
    outlineOffset: 2,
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
    backgroundColor: "#FFFFFF",
    backdropFilter: "blur(24px)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E0E5E1",
    color: "#10161A",
    display: "flex",
    flexDirection: "column",
  },
  item: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: { default: "transparent", ":hover": "#F1F4F1", ":focus-visible": "#F1F4F1" },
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
    lineHeight: "inherit",
    fontSize: 14,
    color: "#10161A",
  },
  texts: { display: "flex", flexDirection: "column", gap: 1, minWidth: 0 },
  detail: { fontSize: 12, color: "#535C57" },
})
