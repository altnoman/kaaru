"use client"

import { useMemo, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Add01Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import { byRecent, matchFolders, useFolders } from "@/lib/collection"
import { toast } from "./toast"

// From this many folders on, the list gets a search field and scrolls inside a fixed height.
const MANY = 6

/**
 * The folders one saved part sits in, as a checklist: a tick for each. With many folders a search
 * narrows the list, and a name that isn't there yet can be made on the spot.
 */
export function FolderChecklist({ id, name }: { id: string; name: string }) {
  const { folders, create, toggleIn } = useFolders()
  const [query, setQuery] = useState("")
  const [naming, setNaming] = useState(false)
  const [draft, setDraft] = useState("")
  // Order set once when the list opens: the folders it is in, then the latest used. Ticking a box
  // then never moves the row out from under the pointer; folders made meanwhile go on top.
  const [order] = useState(() => {
    const recent = byRecent(folders)
    return [...recent.filter((f) => f.ids.includes(id)), ...recent.filter((f) => !f.ids.includes(id))].map((f) => f.id)
  })
  const sorted = useMemo(() => {
    const rank = new Map(order.map((fid, i) => [fid, i]))
    return [...folders].sort((a, b) => (rank.get(a.id) ?? -1) - (rank.get(b.id) ?? -1))
  }, [folders, order])
  const many = folders.length >= MANY
  const q = query.trim().toLowerCase()
  const list = matchFolders(sorted, query)
  const exact = folders.some((f) => f.name.toLowerCase() === q)
  const inCount = folders.filter((f) => f.ids.includes(id)).length

  const make = (value: string) => {
    const n = value.trim()
    setNaming(false)
    setDraft("")
    setQuery("")
    if (!n) return
    const had = folders.find((f) => f.name.toLowerCase() === n.toLowerCase())
    create(n, id)
    toast(had ? `Added ${name} to ${had.name}, which you already had` : `Added ${name} to ${n}`)
  }

  return (
    <div role="group" aria-label={`Folders for ${name}`} {...stylex.props(styles.root)}>
      <p {...stylex.props(styles.head)}>
        Keep {name} in{inCount ? <span {...stylex.props(styles.headCount)}> · {inCount} of {folders.length}</span> : null}
      </p>
      {many ? (
        <label {...stylex.props(styles.search)}>
          <HugeiconsIcon icon={Search01Icon} size={15} strokeWidth={1.8} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && q && !exact) make(query)
              if (e.key === "Escape" && query) {
                e.preventDefault()
                e.stopPropagation()
                setQuery("")
              }
            }}
            placeholder={`Search ${folders.length} folders`}
            aria-label="Search folders"
            {...stylex.props(styles.searchInput)}
          />
        </label>
      ) : null}

      <div {...stylex.props(styles.list, many && styles.listCapped)}>
        {list.map((f) => {
          const on = f.ids.includes(id)
          return (
            <button key={f.id} type="button" role="checkbox" aria-checked={on} onClick={() => toggleIn(f.id, id)} {...stylex.props(styles.check)}>
              <span aria-hidden {...stylex.props(styles.box, on && styles.boxOn)}>
                {on ? <HugeiconsIcon icon={Tick02Icon} size={12} strokeWidth={2.4} /> : null}
              </span>
              <span {...stylex.props(styles.name)}>{f.name}</span>
            </button>
          )
        })}
        {q && list.length === 0 ? <p {...stylex.props(styles.none)}>No folder called “{query.trim()}”</p> : null}
      </div>

      {/* Searching for a name that isn't there offers to make it; otherwise a plain New folder. */}
      {q && !exact ? (
        <button type="button" onClick={() => make(query)} {...stylex.props(styles.check, styles.create)}>
          <span aria-hidden {...stylex.props(styles.box, styles.boxNew)}>
            <HugeiconsIcon icon={Add01Icon} size={12} strokeWidth={2.2} />
          </span>
          <span {...stylex.props(styles.name)}>Create “{query.trim()}”</span>
        </button>
      ) : naming ? (
        <div {...stylex.props(styles.field)}>
          <input
            autoFocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") make(draft)
              if (e.key === "Escape") {
                e.preventDefault()
                e.stopPropagation()
                setNaming(false)
                setDraft("")
              }
            }}
            onBlur={() => make(draft)}
            placeholder="Folder name"
            aria-label="New folder name"
            maxLength={40}
            {...stylex.props(styles.fieldInput)}
          />
        </div>
      ) : (
        <button type="button" onClick={() => setNaming(true)} {...stylex.props(styles.check, styles.create)}>
          <span aria-hidden {...stylex.props(styles.box, styles.boxNew)}>
            <HugeiconsIcon icon={Add01Icon} size={12} strokeWidth={2.2} />
          </span>
          New folder
        </button>
      )}
    </div>
  )
}

const styles = stylex.create({
  root: { display: "flex", flexDirection: "column", padding: 6, borderRadius: 14, backgroundColor: "var(--k-fill)" },
  headCount: { color: "var(--k-faint)", fontVariantNumeric: "tabular-nums" },
  head: { margin: 0, paddingInline: 10, paddingTop: 6, paddingBottom: 4, fontSize: 12, color: "var(--k-muted)" },
  search: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    height: 36,
    marginInline: 4,
    marginBottom: 4,
    paddingInline: 10,
    borderRadius: 10,
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-faint)",
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 14,
    outline: "none",
    "::placeholder": { color: "var(--k-faint)" },
  },
  list: { display: "flex", flexDirection: "column" },
  // About six rows tall, then it scrolls; the search above and New folder below stay in view.
  listCapped: { maxHeight: 216, overflowY: "auto", overscrollBehavior: "contain", scrollbarWidth: "thin" },
  check: {
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    gap: 10,
    minHeight: 36,
    paddingInline: 10,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 14,
    textAlign: "left",
    cursor: "pointer",
  },
  name: { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  create: { color: "var(--k-muted)" },
  none: { margin: 0, paddingInline: 10, paddingBlock: 8, fontSize: 13, color: "var(--k-muted)" },
  box: {
    flexShrink: 0,
    display: "inline-grid",
    placeItems: "center",
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-canvas)",
    boxSizing: "border-box",
  },
  boxOn: { borderColor: "var(--k-text)", backgroundColor: "var(--k-text)" },
  boxNew: { borderStyle: "dashed", color: "var(--k-muted)", backgroundColor: "transparent" },
  field: { padding: 4 },
  fieldInput: {
    width: "100%",
    height: 34,
    paddingInline: 12,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 999,
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
  },
})
