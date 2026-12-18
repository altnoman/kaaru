"use client"

import { useMemo, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon, Search01Icon } from "@hugeicons/core-free-icons"

import type { TableColumn, TableProps, TableRow } from "../_contract"

const PHONE = "@media (max-width: 860px)"

const int = new Intl.NumberFormat("en-US")
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 })

function cell(c: TableColumn | undefined, v: string | number | undefined, short = false) {
  if (v === undefined) return ""
  if (typeof v !== "number") return String(v)
  if (short && c?.compact) return compact.format(v)
  if (c?.format === "pct") return `${v.toFixed(1)}%`
  if (c?.format === "usd") return usd.format(v)
  return int.format(v)
}

const isNum = (c: TableColumn) => c.kind === "number" || c.format !== undefined

/**
 * Dialplan's table: a frosted white card with a gray pill search in the corner, hairline rows, gray
 * header labels that sort on press (the sorted one turns ink with ↓ or ↑), and a "Show all" text link
 * under the top rows. On the phone the table turns into a white list of rows (name, one quiet line,
 * the sorted value with its short name, a chevron) with a gray sort switch above it.
 */
export function Table({ title, subtitle, columns, rows, searchPlaceholder, detailKey, summaryKey, onRowPick, sort: sort0, limit, metaKey, phoneSort, onRowOpen }: TableProps) {
  const first = columns[0]?.key ?? "id"
  const shownCols = columns.filter((c) => c.key !== detailKey)
  const numCols = shownCols.filter((c) => c.key !== first)
  const lastNum = [...columns].reverse().find(isNum)?.key
  const [q, setQ] = useState("")
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(sort0 ? { key: sort0.key, dir: sort0.dir === "asc" ? 1 : -1 } : null)
  const [all, setAll] = useState(false)
  const open = (id: string) => (onRowOpen ?? onRowPick)?.(id)

  const sorted = useMemo(() => {
    const needle = q.trim().toLowerCase()
    const f = needle ? rows.filter((r) => String(r[first]).toLowerCase().includes(needle)) : rows
    if (!sort) return f
    return [...f].sort((a, b) => {
      const va = a[sort.key]
      const vb = b[sort.key]
      return (typeof va === "number" && typeof vb === "number" ? va - vb : String(va).localeCompare(String(vb))) * sort.dir
    })
  }, [rows, q, sort, first])
  const cap = limit ?? Infinity
  const shown = all || q ? sorted : sorted.slice(0, cap)
  const by = (key: string) =>
    setSort((s0) => ({ key, dir: s0 && s0.key === key ? (s0.dir === 1 ? -1 : 1) : key === first ? 1 : -1 }))

  const phoneKey = sort && (phoneSort ?? []).includes(sort.key) ? sort.key : (summaryKey ?? lastNum)
  const phoneCol = columns.find((c) => c.key === phoneKey)
  const colOf = (k: string) => columns.find((c) => c.key === k)

  return (
    <section aria-label={title} {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          <p {...stylex.props(s.subtitle)}>{subtitle}</p>
        </div>
        {searchPlaceholder && (
          <label {...stylex.props(s.search)}>
            <HugeiconsIcon icon={Search01Icon} size={16} strokeWidth={1.5} aria-hidden />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={searchPlaceholder} aria-label={searchPlaceholder} {...stylex.props(s.input)} />
          </label>
        )}
      </header>

      {phoneSort && phoneSort.length > 0 && (
        <div {...stylex.props(s.phoneSort)}>
          <div role="radiogroup" aria-label={`Sort ${title.toLowerCase()}`} {...stylex.props(s.pills)}>
            {phoneSort.map((k) => (
              <button
                key={k}
                type="button"
                role="radio"
                aria-checked={sort?.key === k}
                onClick={() => setSort({ key: k, dir: k === first ? 1 : -1 })}
                {...stylex.props(s.pill, sort?.key === k && s.pillOn)}
              >
                {(() => {
                  const c = colOf(k)
                  return c?.short ? c.short[0].toUpperCase() + c.short.slice(1) : (c?.label ?? k)
                })()}
              </button>
            ))}
          </div>
        </div>
      )}

      <table {...stylex.props(s.table)}>
        <thead>
          <tr>
            {shownCols.map((c) => {
              const on = sort?.key === c.key
              const num = c.key !== first && isNum(c)
              return (
                <th key={c.key} scope="col" aria-sort={on ? (sort?.dir === 1 ? "ascending" : "descending") : "none"} {...stylex.props(s.th, num && s.num)}>
                  <button type="button" onClick={() => by(c.key)} {...stylex.props(s.sortBtn, on && s.sortOn)}>
                    {c.label}
                    <span aria-hidden {...stylex.props(s.arrow, !on && s.arrowOff)}>
                      {on && sort?.dir === 1 ? "↑" : "↓"}
                    </span>
                  </button>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {shown.map((r: TableRow) => (
            <tr key={r.id} onClick={() => open(r.id)} {...stylex.props(s.tr)}>
              <th scope="row" {...stylex.props(s.td)}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    open(r.id)
                  }}
                  {...stylex.props(s.rowBtn)}
                >
                  {r[first]}
                </button>
                {detailKey && r[detailKey] !== undefined && <span {...stylex.props(s.detail)}>{r[detailKey]}</span>}
              </th>
              {numCols.map((c) => (
                <td key={c.key} {...stylex.props(s.td, isNum(c) && s.num, c.kind === "muted" && s.muted)}>
                  {cell(c, r[c.key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <ul {...stylex.props(s.rows)}>
        {shown.map((r) => (
          <li key={r.id}>
            <button type="button" onClick={() => open(r.id)} {...stylex.props(s.row)}>
              <span {...stylex.props(s.rowText)}>
                <span {...stylex.props(s.rowTitle)}>{r[first]}</span>
                {(metaKey ?? detailKey) && <span {...stylex.props(s.rowMeta)}>{r[(metaKey ?? detailKey) as string]}</span>}
              </span>
              {phoneKey && (
                <span {...stylex.props(s.rowVal)}>
                  {cell(phoneCol, r[phoneKey], true)}
                  <span {...stylex.props(s.rowValCap)}>{phoneCol?.short ?? phoneCol?.label.toLowerCase()}</span>
                </span>
              )}
              <HugeiconsIcon icon={ArrowRight01Icon} size={16} strokeWidth={1.5} aria-hidden />
            </button>
          </li>
        ))}
      </ul>

      {!q && sorted.length > cap && (
        <div>
          <button type="button" onClick={() => setAll((v) => !v)} {...stylex.props(s.text)}>
            {all ? `Show top ${cap}` : `Show all ${sorted.length}`}
          </button>
        </div>
      )}
    </section>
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
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minWidth: 0 },
  titles: { display: "grid", gap: 3, minWidth: 0 },
  title: { margin: 0, fontSize: { default: 16, [PHONE]: 18 }, fontWeight: { default: 400, [PHONE]: 500 }, lineHeight: 1.25, letterSpacing: "-0.005em" },
  subtitle: { margin: 0, fontSize: { default: 12, [PHONE]: 13 }, color: "#6B6B68", lineHeight: 1.4 },

  search: {
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexShrink: 0,
    height: { default: 38, [PHONE]: 44 },
    width: { default: 210, [PHONE]: 150 },
    paddingInline: 12,
    borderRadius: 999,
    backgroundColor: "#ECECEB",
    color: "#6B6B68",
  },
  input: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    outline: "none",
    minWidth: 0,
    flex: "1 1 auto",
    fontFamily: "inherit",
    fontSize: { default: 13, [PHONE]: 16 },
    color: "#232322",
  },

  phoneSort: { display: { default: "none", [PHONE]: "block" } },
  pills: { display: "inline-flex", gap: 2, flexWrap: "nowrap", minWidth: 0, padding: 3, borderRadius: 999, backgroundColor: "#ECECEB" },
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

  table: { width: "100%", borderCollapse: "collapse", fontSize: 13, fontVariantNumeric: "tabular-nums", display: { default: "table", [PHONE]: "none" } },
  th: {
    textAlign: "left",
    fontWeight: 400,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "rgba(0,0,0,0.07)",
  },
  num: { textAlign: "right" },
  sortBtn: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    minHeight: 28,
    padding: 0,
    fontFamily: "inherit",
    fontSize: 12,
    color: { default: "#6B6B68", ":hover": "#232322" },
  },
  sortOn: { color: "#232322" },
  arrow: { fontSize: 11, width: 10 },
  arrowOff: { opacity: 0 },
  tr: { cursor: "pointer", backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,0.82)" } },
  td: {
    paddingBlock: 9,
    paddingInline: 6,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "rgba(0,0,0,0.045)",
    whiteSpace: "nowrap",
    fontWeight: 400,
    textAlign: "left",
  },
  muted: { color: "#6B6B68" },
  detail: { display: "block", fontSize: 12, color: "#6B6B68" },
  rowBtn: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    cursor: "pointer",
    fontFamily: "inherit",
    fontSize: 13,
    color: "#232322",
    textAlign: "left",
  },

  rows: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: { default: "none", [PHONE]: "grid" },
    borderRadius: 14,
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
    gap: 10,
    minHeight: 56,
    paddingInline: 14,
    backgroundColor: { default: "transparent", ":active": "#F4F4F3" },
    color: "#232322",
    fontFamily: "inherit",
    textAlign: "left",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "rgba(0,0,0,0.045)",
  },
  rowText: { display: "grid", gap: 2, flex: "1 1 auto", minWidth: 0 },
  rowTitle: { fontSize: 15 },
  rowMeta: { fontSize: 12, color: "#6B6B68", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  rowVal: { display: "grid", justifyItems: "end", fontSize: 15, fontVariantNumeric: "tabular-nums" },
  rowValCap: { fontSize: 11, color: "#6B6B68" },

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
