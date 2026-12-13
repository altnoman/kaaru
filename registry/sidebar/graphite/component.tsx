"use client"

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, Search01Icon } from "@hugeicons/core-free-icons"

import type { SidebarItem, SidebarProps } from "../_contract"

/**
 * A 276px pale gray sidebar on one hairline: the brand and a search button up top, then quiet
 * collapsible sections of 38px rows where the current page sits on a slightly darker gray. The
 * secondary links carry small colored tiles with white glyphs; the person sits on a hairline at the
 * foot. Search opens a white field over a dim scrim that finds any link by name.
 */
export function Sidebar({ brand, items, secondary, activeId, user, onSelect }: SidebarProps) {
  const [find, setFind] = useState(false)
  const all = useMemo(() => [...items, ...(secondary ?? [])], [items, secondary])

  return (
    <aside {...stylex.props(styles.side)}>
      <div {...stylex.props(styles.brandRow)}>
        <span {...stylex.props(styles.brand)}>
          {brand.logo ? <img src={brand.logo} alt="" width={28} height={28} {...stylex.props(styles.mark)} /> : null}
          <span {...stylex.props(styles.brandName)}>{brand.name}</span>
        </span>
        <button type="button" aria-label="Search" title="Search" onClick={() => setFind(true)} {...stylex.props(styles.focus, styles.sideIcon)}>
          <HugeiconsIcon icon={Search01Icon} size={18} aria-hidden />
        </button>
      </div>

      <nav aria-label="Main" {...stylex.props(styles.sections)}>
        <Section title="Menu">
          {items.map((item) => (
            <Row key={item.id} item={item} on={item.id === activeId} onSelect={onSelect} />
          ))}
        </Section>
        {secondary?.length ? (
          <Section title="More">
            {secondary.map((item, i) => (
              <Row key={item.id} item={item} on={item.id === activeId} onSelect={onSelect} tile={TILES[i % TILES.length]} />
            ))}
          </Section>
        ) : null}
      </nav>

      <div {...stylex.props(styles.me)}>
        <img src={user.avatar} alt="" width={32} height={32} {...stylex.props(styles.avatar)} />
        <span {...stylex.props(styles.meText)}>
          <span {...stylex.props(styles.meName)}>{user.name}</span>
          <span {...stylex.props(styles.meRole)}>{user.role}</span>
        </span>
      </div>

      <Find
        open={find}
        items={all}
        onClose={() => setFind(false)}
        onPick={(id) => {
          onSelect?.(id)
          setFind(false)
        }}
      />
    </aside>
  )
}

/** A collapsible group of rows under a quiet heading. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(true)
  return (
    <section {...stylex.props(styles.section)}>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} {...stylex.props(styles.focus, styles.sectionHead)}>
        <span {...stylex.props(styles.label)}>{title}</span>
        <span {...stylex.props(styles.caret, !open && styles.caretShut)}>
          <HugeiconsIcon icon={ArrowDown01Icon} size={14} strokeWidth={2} aria-hidden />
        </span>
      </button>
      {open ? <ul {...stylex.props(styles.rows)}>{children}</ul> : null}
    </section>
  )
}

function Row({ item, on, onSelect, tile }: { item: SidebarItem; on: boolean; onSelect?: (id: string) => void; tile?: number }) {
  return (
    <li>
      <button
        type="button"
        aria-current={on ? "page" : undefined}
        onClick={() => onSelect?.(item.id)}
        {...stylex.props(styles.focus, styles.row, on && styles.rowOn)}
      >
        {tile !== undefined ? (
          <span {...stylex.props(styles.tile, tints[`t${tile}` as keyof typeof tints])}>
            <HugeiconsIcon icon={item.icon} size={15} strokeWidth={2} aria-hidden />
          </span>
        ) : (
          <HugeiconsIcon icon={item.icon} size={20} strokeWidth={1.6} aria-hidden />
        )}
        <span {...stylex.props(styles.label)}>{item.label}</span>
        {item.badge ? (
          <span aria-label={`${item.badge} new`} {...stylex.props(styles.badge, on && styles.badgeOn)}>
            {item.badge}
          </span>
        ) : null}
      </button>
    </li>
  )
}

/** The search field over a scrim, with matching links listed as sidebar rows. */
function Find({ open, items, onClose, onPick }: { open: boolean; items: SidebarItem[]; onClose: () => void; onPick: (id: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const uid = useId()
  const [q, setQ] = useState("")
  const [cursor, setCursor] = useState(0)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      setQ("")
      setCursor(0)
      setTimeout(() => input.current?.focus(), 0)
    }
    if (!open && d.open) d.close()
  }, [open])

  const needle = q.trim().toLowerCase()
  const hits = needle ? items.filter((i) => i.label.toLowerCase().includes(needle)) : items

  return (
    <dialog
      ref={ref}
      aria-label="Search"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      {...stylex.props(styles.dialog)}
    >
      <div {...stylex.props(styles.findBox)}>
        <label {...stylex.props(styles.findField)}>
          <HugeiconsIcon icon={Search01Icon} size={18} aria-hidden />
          <input
            ref={input}
            type="search"
            value={q}
            placeholder="Go to a page"
            aria-label="Go to a page"
            role="combobox"
            aria-expanded
            aria-controls={`${uid}-list`}
            aria-activedescendant={hits[cursor] ? `${uid}-${cursor}` : undefined}
            onChange={(e) => {
              setQ(e.target.value)
              setCursor(0)
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault()
                setCursor((c) => Math.min(hits.length - 1, c + 1))
              }
              if (e.key === "ArrowUp") {
                e.preventDefault()
                setCursor((c) => Math.max(0, c - 1))
              }
              if (e.key === "Enter" && hits[cursor]) {
                e.preventDefault()
                onPick(hits[cursor].id)
              }
            }}
            {...stylex.props(styles.findInput)}
          />
        </label>
        <ul id={`${uid}-list`} role="listbox" aria-label="Pages" {...stylex.props(styles.hits)}>
          {hits.length === 0 ? <li {...stylex.props(styles.none)}>No page by that name</li> : null}
          {hits.map((h, i) => (
            <li
              key={h.id}
              id={`${uid}-${i}`}
              role="option"
              aria-selected={i === cursor}
              onMouseMove={() => setCursor(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onPick(h.id)}
              {...stylex.props(styles.row, styles.hit, i === cursor && styles.hitOn)}
            >
              <HugeiconsIcon icon={h.icon} size={20} strokeWidth={1.6} aria-hidden />
              <span {...stylex.props(styles.label)}>{h.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  )
}

const TILES = [0, 1, 2, 3, 4]

/** One tile color per secondary link, in order. White glyphs read on all five. */
const tints = stylex.create({
  t0: { backgroundColor: "#1A9CEB" },
  t1: { backgroundColor: "#14B46E" },
  t2: { backgroundColor: "#EE3D5B" },
  t3: { backgroundColor: "#5B5BF0" },
  t4: { backgroundColor: "#F08C1A" },
})

const styles = stylex.create({
  side: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: 24,
    width: 276,
    maxWidth: "100%",
    height: "100%",
    minHeight: 600,
    paddingBlock: 16,
    paddingInline: 12,
    backgroundColor: "#F8F8F8",
    borderInlineEndWidth: 1,
    borderInlineEndStyle: "solid",
    borderInlineEndColor: "#E3E3E6",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  focus: {
    font: "inherit",
    cursor: "pointer",
    outlineColor: "#1C1C1F",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  brandRow: { display: "flex", alignItems: "center", gap: 4, paddingInlineStart: 4 },
  brand: { display: "flex", alignItems: "center", gap: 10, flexGrow: 1, minWidth: 0 },
  mark: { display: "block", width: 28, height: 28, borderRadius: 7, flexShrink: 0, objectFit: "cover" },
  brandName: { fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  sideIcon: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 32,
    height: 32,
    flexShrink: 0,
    padding: 0,
    borderWidth: 0,
    borderRadius: 10,
    color: { default: "#4A4A50", ":hover": "#1C1C1F" },
    backgroundColor: { default: "transparent", ":hover": "#F0F0F0" },
  },
  sections: { display: "flex", flexDirection: "column", gap: 16, flexGrow: 1 },
  section: { display: "flex", flexDirection: "column", gap: 2 },
  sectionHead: {
    display: "flex",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    maxWidth: "100%",
    height: 28,
    paddingBlock: 0,
    paddingInline: 8,
    borderWidth: 0,
    borderRadius: 6,
    backgroundColor: "transparent",
    fontSize: 13,
    fontWeight: 500,
    color: { default: "#7A7A82", ":hover": "#4A4A50" },
  },
  caret: { display: "inline-flex", transitionProperty: "transform", transitionDuration: "150ms" },
  caretShut: { transform: "rotate(-90deg)" },
  rows: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 2 },
  row: {
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    gap: 12,
    width: "100%",
    height: 38,
    paddingBlock: 0,
    paddingInline: 8,
    borderWidth: 0,
    borderRadius: 10,
    textAlign: "start",
    fontSize: 15,
    color: "#4A4A50",
    backgroundColor: { default: "transparent", ":hover": "#F0F0F0" },
  },
  rowOn: { backgroundColor: { default: "#EBEBEB", ":hover": "#EBEBEB" }, color: "#1C1C1F", fontWeight: 500 },
  label: { flexGrow: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  tile: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 22,
    height: 22,
    flexShrink: 0,
    borderRadius: 6,
    color: "#FFFFFF",
  },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    minWidth: 22,
    height: 22,
    paddingInline: 7,
    boxSizing: "border-box",
    borderRadius: 999,
    backgroundColor: "#E8E8EB",
    color: "#4A4A50",
    fontSize: 12,
    fontWeight: 600,
    fontVariantNumeric: "tabular-nums",
  },
  badgeOn: { backgroundColor: "#FFFFFF" },
  me: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "#E3E3E6",
  },
  avatar: { display: "block", width: 32, height: 32, borderRadius: 999, objectFit: "cover", flexShrink: 0, backgroundColor: "#E8E8EB" },
  meText: { display: "flex", flexDirection: "column", minWidth: 0 },
  meName: { fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  meRole: { fontSize: 12, color: "#7A7A82" },
  dialog: {
    boxSizing: "border-box",
    width: "100vw",
    maxWidth: "100vw",
    height: "100dvh",
    maxHeight: "100dvh",
    margin: 0,
    paddingTop: "14vh",
    paddingInline: 16,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "#1C1C1F",
    fontFamily: "inherit",
    outline: "none",
    "::backdrop": { backgroundColor: "rgba(0, 0, 0, 0.32)" },
  },
  findBox: {
    boxSizing: "border-box",
    width: "min(560px, 100%)",
    marginInline: "auto",
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E3E3E6",
  },
  findField: { display: "flex", alignItems: "center", gap: 12, height: 52, paddingInline: 16, color: "#7A7A82" },
  findInput: {
    flexGrow: 1,
    minWidth: 0,
    padding: 0,
    borderWidth: 0,
    appearance: "none",
    outline: "none",
    backgroundColor: "transparent",
    fontFamily: "inherit",
    fontSize: 16,
    color: "#1C1C1F",
  },
  hits: {
    listStyle: "none",
    margin: 0,
    padding: 8,
    display: "flex",
    flexDirection: "column",
    gap: 2,
    maxHeight: "50dvh",
    overflowY: "auto",
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "#E3E3E6",
  },
  hit: { cursor: "pointer", backgroundColor: "transparent" },
  hitOn: { backgroundColor: "#F0F0F0", color: "#1C1C1F" },
  none: { paddingBlock: 10, paddingInline: 8, fontSize: 14, color: "#7A7A82" },
})
