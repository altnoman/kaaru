"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, MoreHorizontalIcon, Search01Icon } from "@hugeicons/core-free-icons"

import type { TableColumn, TableProps, TableRow, TableStatus } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const NARROW = "@media (max-width: 1439px)"

type Mark = "live" | "watch" | "stop" | "off"
const MARK: Record<TableStatus, Mark> = { positive: "live", warning: "watch", critical: "stop", neutral: "off" }

const show = (v: string | number | undefined) => (typeof v === "number" ? v.toLocaleString("en-US") : (v ?? ""))
const sortValue = (v: string | number | undefined, numeric: boolean) => {
  if (typeof v === "number") return v
  if (numeric) {
    const n = parseFloat(String(v ?? "").replace(/[^0-9.\-]/g, ""))
    return Number.isNaN(n) ? 0 : n
  }
  return String(v ?? "")
}

/**
 * A white card holding a book of rows. Desktop: a search pill, then a sortable table with hairline
 * rows, the name in semibold with its type under it, status as a dot and words, and a round ⋯ at each
 * row's end; the name picks the row (a soft tint marks it). Phone: plain rows with a dot, name,
 * "type · status" and the summary figure, ending in a chevron.
 */
export function Table({
  title,
  subtitle,
  columns,
  rows,
  statusTone = {},
  action,
  actionIcon,
  onAction,
  searchPlaceholder,
  detailKey,
  summaryKey,
  onRowPick,
  rowMenu,
  onRowMenu,
}: TableProps) {
  const cols = columns.filter((c) => c.key !== detailKey)
  const first = cols[0]
  const numeric = (c: TableColumn) => c.kind === "number"
  const summary = columns.find((c) => c.key === summaryKey) ?? [...columns].reverse().find(numeric)
  const statusCol = columns.find((c) => c.kind === "status")
  const [q, setQ] = useState("")
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(summary ? { key: summary.key, dir: -1 } : null)
  const [picked, setPicked] = useState<string | null>(null)

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const list = first ? rows.filter((r) => String(r[first.key] ?? "").toLowerCase().includes(needle)) : rows
    if (!sort) return list
    const col = columns.find((c) => c.key === sort.key)
    const num = col ? numeric(col) : false
    return [...list].sort((a, b) => {
      const x = sortValue(a[sort.key], num)
      const y = sortValue(b[sort.key], num)
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * sort.dir
    })
  }, [rows, q, sort, first, columns])

  const pick = (r: TableRow) => {
    setPicked((p) => (p === r.id ? null : r.id))
    onRowPick?.(r.id)
  }
  const dot = (r: TableRow) => {
    const tone = statusCol ? statusTone[String(r[statusCol.key])] : undefined
    return <span aria-hidden {...stylex.props(s.dot, s[MARK[tone ?? "positive"]])} />
  }
  const short = action?.split(" ")[0]

  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          <p {...stylex.props(s.lede)}>{subtitle}</p>
        </div>
        {action && (
          <div {...stylex.props(s.tools)}>
            <button type="button" onClick={onAction} {...stylex.props(s.pill)}>
              {actionIcon && <HugeiconsIcon icon={actionIcon} size={16} strokeWidth={1.6} aria-hidden />}
              <span {...stylex.props(short !== action && s.long)}>{action}</span>
              {short !== action && (
                <span aria-hidden {...stylex.props(s.short)}>
                  {short}
                </span>
              )}
            </button>
          </div>
        )}
      </header>

      {searchPlaceholder && (
        <label {...stylex.props(s.search)}>
          <HugeiconsIcon icon={Search01Icon} size={16} strokeWidth={1.6} aria-hidden />
          <span {...stylex.props(s.sr)}>{searchPlaceholder}</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder} {...stylex.props(s.input)} />
        </label>
      )}

      {/* Desktop table */}
      <div {...stylex.props(s.tableWrap)}>
        <table {...stylex.props(s.table)}>
          <thead>
            <tr>
              {cols.map((c) => {
                const on = sort?.key === c.key
                const num = numeric(c)
                return (
                  <th key={c.key} scope="col" aria-sort={on ? (sort?.dir === 1 ? "ascending" : "descending") : "none"} {...stylex.props(s.th, num && s.num)}>
                    <button
                      type="button"
                      onClick={() => setSort({ key: c.key, dir: on ? (sort?.dir === 1 ? -1 : 1) : num ? -1 : 1 })}
                      {...stylex.props(s.sortBtn, num && s.sortNum, on && s.sortOn)}
                    >
                      {c.label}
                      <span aria-hidden {...stylex.props(s.sortIcon, on && s.sortIconOn)}>
                        {on ? (sort?.dir === 1 ? "↑" : "↓") : "↕"}
                      </span>
                    </button>
                  </th>
                )
              })}
              {rowMenu && rowMenu.length > 0 && (
                <th scope="col" {...stylex.props(s.th)}>
                  <span {...stylex.props(s.sr)}>Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => {
              const on = picked === r.id
              return (
                <tr key={r.id} {...stylex.props(s.tr, on && s.trOn)}>
                  {cols.map((c, ci) => (
                    <td key={c.key} {...stylex.props(s.td, numeric(c) && s.num, c.kind === "muted" && s.muted)}>
                      {ci === 0 ? (
                        <span {...stylex.props(s.nameCell)}>
                          <button type="button" onClick={() => pick(r)} aria-pressed={on} {...stylex.props(s.nameBtn)}>
                            {show(r[c.key])}
                          </button>
                          {detailKey && <span {...stylex.props(s.type)}>{show(r[detailKey])}</span>}
                        </span>
                      ) : c.kind === "status" ? (
                        <span {...stylex.props(s.status)}>
                          <span aria-hidden {...stylex.props(s.dot, s[MARK[statusTone[String(r[c.key])] ?? "positive"]])} />
                          {show(r[c.key])}
                        </span>
                      ) : (
                        show(r[c.key])
                      )}
                    </td>
                  ))}
                  {rowMenu && rowMenu.length > 0 && (
                    <td {...stylex.props(s.td, s.menuCell)}>
                      <RowMenu label={`More for ${show(first ? r[first.key] : r.id)}`} options={rowMenu} onPick={(o) => onRowMenu?.(r.id, o)} />
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Phone rows */}
      <ul {...stylex.props(s.rows)}>
        {shown.map((r) => {
          const on = picked === r.id
          const detail = [detailKey ? show(r[detailKey]) : "", statusCol ? show(r[statusCol.key]) : ""].filter(Boolean).join(" · ")
          return (
            <li key={r.id}>
              <button type="button" onClick={() => pick(r)} aria-pressed={on} {...stylex.props(s.prow, on && s.trOn)}>
                {dot(r)}
                <span {...stylex.props(s.ptexts)}>
                  <span {...stylex.props(s.pname)}>{show(first ? r[first.key] : r.id)}</span>
                  {detail && <span {...stylex.props(s.pdetail)}>{detail}</span>}
                </span>
                {summary && <span {...stylex.props(s.pval)}>{show(r[summary.key])}</span>}
                <span aria-hidden {...stylex.props(s.disclose)}>
                  <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={1.6} />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {shown.length === 0 && <p {...stylex.props(s.empty)}>Nothing matches “{q}”.</p>}
    </section>
  )
}

const s = stylex.create({
  card: {
    boxSizing: "border-box",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: 16,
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
  tools: { display: "flex", alignItems: "center", gap: 6, flexShrink: 0 },
  pill: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: { default: 38, [PHONE]: 44 },
    paddingInline: 16,
    borderRadius: 999,
    fontFamily: "inherit",
    lineHeight: "inherit",
    fontSize: 14,
    fontWeight: 600,
    whiteSpace: "nowrap",
    backgroundColor: { default: "rgba(16,22,26,.05)", ":hover": "rgba(16,22,26,.09)" },
    backdropFilter: "blur(20px)",
    color: "#10161A",
    transition: "background-color 140ms, transform 140ms",
    transform: { default: null, ":active": "scale(.97)" },
    outline: { ":focus-visible": "2px solid #10161A" },
    outlineOffset: 2,
  },
  long: { display: { default: "inline", [PHONE]: "none" } },
  short: { display: { default: "none", [PHONE]: "inline" } },
  search: {
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    gap: 8,
    height: { default: 40, [PHONE]: 44 },
    paddingInline: 14,
    borderRadius: 999,
    backgroundColor: "#F1F4F1",
    color: "#535C57",
    maxWidth: { default: 320, [PHONE]: "none" },
  },
  input: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    outline: "none",
    flexGrow: 1,
    minWidth: 0,
    padding: 0,
    fontFamily: "inherit",
    lineHeight: "inherit",
    fontSize: { default: 14, [PHONE]: 16 },
    color: "#10161A",
    height: "100%",
  },
  tableWrap: { display: { default: "block", [PHONE]: "none" }, overflowX: "auto", marginInline: -8 },
  table: { width: "100%", borderCollapse: "collapse", fontSize: { default: 14, [NARROW]: 13 }, fontVariantNumeric: "tabular-nums" },
  th: {
    textAlign: "left",
    paddingInline: { default: 7, [NARROW]: 5 },
    paddingBlock: 4,
    fontWeight: 500,
    fontSize: 12,
    color: "#535C57",
    whiteSpace: "normal",
    verticalAlign: "bottom",
    lineHeight: 1.2,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "#E0E5E1",
  },
  num: { textAlign: "right" },
  muted: { color: "#535C57" },
  sortBtn: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    minHeight: 32,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "flex-end",
    gap: 4,
    textAlign: "inherit",
    fontSize: "inherit",
    fontWeight: "inherit",
    fontFamily: "inherit",
    lineHeight: "inherit",
    color: { default: "#535C57", ":hover": "#10161A" },
  },
  sortNum: { flexDirection: "row-reverse" },
  sortOn: { color: "#10161A", fontWeight: 600 },
  sortIcon: { fontSize: 11, color: "#8A938D", width: 10, textAlign: "center" },
  sortIconOn: { color: "#10161A" },
  tr: { transition: "background-color 140ms", backgroundColor: { default: "transparent", ":hover": "#F1F4F1" } },
  trOn: { backgroundColor: "#E7ECE8" },
  td: {
    paddingInline: { default: 7, [NARROW]: 5 },
    height: 52,
    whiteSpace: "nowrap",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "#ECEFEC",
  },
  nameBtn: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    minHeight: 24,
    cursor: "pointer",
    fontFamily: "inherit",
    fontWeight: 600,
    fontSize: 14,
    color: "#10161A",
    textAlign: "left",
    lineHeight: 1.25,
    textDecorationLine: { default: "none", ":hover": "underline" },
    textUnderlineOffset: 3,
  },
  type: { color: "#535C57", fontSize: 12 },
  nameCell: { display: "flex", flexDirection: "column", lineHeight: 1.2, whiteSpace: "normal", minWidth: 110, maxWidth: 160, paddingBlock: 6 },
  status: { display: "inline-flex", alignItems: "center", gap: 6, whiteSpace: "normal", minWidth: 96, lineHeight: 1.3, fontSize: 13 },
  menuCell: { width: 44, textAlign: "right" },
  dot: { boxSizing: "border-box", display: "inline-block", width: 10, height: 10, borderRadius: 999, flexShrink: 0 },
  live: { backgroundColor: "#E3E65A" },
  watch: { backgroundColor: "#E3E65A", borderWidth: 2.5, borderStyle: "solid", borderColor: "#4E7E6B" },
  stop: { backgroundColor: "#2E544E" },
  off: { backgroundColor: "transparent", borderWidth: 1.5, borderStyle: "solid", borderColor: "#8A938D" },
  rows: { listStyle: "none", margin: 0, padding: 0, display: { default: "none", [PHONE]: "flex" }, flexDirection: "column", marginInline: -6 },
  prow: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: { default: "transparent", ":active": "#F1F4F1" },
    cursor: "pointer",
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: 12,
    minHeight: 60,
    paddingInline: 6,
    textAlign: "left",
    fontFamily: "inherit",
    lineHeight: "inherit",
    color: "#10161A",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "#ECEFEC",
  },
  ptexts: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flexGrow: 1 },
  pname: { fontSize: 15, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  pdetail: { fontSize: 13, color: "#535C57", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  disclose: { display: "inline-flex", transform: "rotate(-90deg)", color: "#8A938D" },
  pval: { fontSize: 15, fontWeight: 600, fontVariantNumeric: "tabular-nums" },
  empty: { margin: 0, fontSize: 14, color: "#535C57" },
  sr: { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)", whiteSpace: "nowrap" },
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
