"use client"

import { useEffect, useId, useMemo, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Search01Icon } from "@hugeicons/core-free-icons"

import type { CommandItem, CommandPaletteProps } from "../_contract"

const PHONE = "@media (max-width: 767px)"

/**
 * A white search box with 14px corners on one hairline, dropped 14% down the window over a dim scrim:
 * a tall 52px field with a 16px input, then results under quiet 13px headings as 38px rows. The row
 * under the cursor sits on a soft gray; codes are set in mono and the detail drops away on phones.
 */
export function CommandPalette({
  open,
  onOpenChange,
  placeholder,
  items,
  onSelect,
  emptyLabel,
  presentation = "modal",
}: CommandPaletteProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const uid = useId()
  const modal = presentation === "modal"
  const [q, setQ] = useState("")
  const [cursor, setCursor] = useState(0)

  useEffect(() => {
    if (!modal) return
    const d = ref.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      setQ("")
      setCursor(0)
      setTimeout(() => input.current?.focus(), 0)
    }
    if (!open && d.open) d.close()
  }, [open, modal])

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return items.filter((i) => !needle || `${i.label} ${i.code ?? ""} ${i.detail ?? ""} ${i.group}`.toLowerCase().includes(needle))
  }, [q, items])

  // Group in first-seen order; the flat order below drives the arrow keys.
  const groups = useMemo(() => {
    const map = new Map<string, CommandItem[]>()
    for (const r of results) {
      const g = map.get(r.group)
      if (g) g.push(r)
      else map.set(r.group, [r])
    }
    return [...map.entries()]
  }, [results])
  const flat = useMemo(() => groups.flatMap(([, list]) => list), [groups])

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-index="${cursor}"]`)?.scrollIntoView({ block: "nearest" })
  }, [cursor])

  const close = () => onOpenChange(false)
  const go = (item: CommandItem) => {
    onSelect?.(item.id)
    close()
  }
  const optionId = (n: number) => `${uid}-opt-${n}`
  const listId = `${uid}-list`

  let n = -1
  const box = (
    <div {...stylex.props(styles.box)}>
      <label {...stylex.props(styles.field)}>
        <HugeiconsIcon icon={Search01Icon} size={18} aria-hidden />
        <input
          ref={input}
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value)
            setCursor(0)
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              e.preventDefault()
              setCursor((c) => Math.min(flat.length - 1, c + 1))
            }
            if (e.key === "ArrowUp") {
              e.preventDefault()
              setCursor((c) => Math.max(0, c - 1))
            }
            if (e.key === "Enter" && flat[cursor]) {
              e.preventDefault()
              go(flat[cursor])
            }
            if (e.key === "Escape" && !modal) close()
          }}
          placeholder={placeholder}
          aria-label={placeholder}
          role="combobox"
          aria-expanded
          aria-autocomplete="list"
          aria-controls={listId}
          aria-activedescendant={flat[cursor] ? optionId(cursor) : undefined}
          {...stylex.props(styles.input)}
        />
      </label>
      <div ref={listRef} id={listId} role="listbox" aria-label={placeholder} {...stylex.props(styles.list)}>
        {flat.length === 0 ? <p {...stylex.props(styles.empty)}>{emptyLabel}</p> : null}
        {groups.map(([group, list]) => (
          <div key={group} role="group" aria-labelledby={`${uid}-g-${group}`} {...stylex.props(styles.group)}>
            <p id={`${uid}-g-${group}`} {...stylex.props(styles.groupHead)}>
              {group}
            </p>
            {list.map((r) => {
              n += 1
              const i = n
              const on = i === cursor
              return (
                <div
                  key={r.id}
                  id={optionId(i)}
                  data-index={i}
                  role="option"
                  aria-selected={on}
                  onMouseMove={() => setCursor(i)}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => go(r)}
                  {...stylex.props(styles.row, on && styles.rowOn)}
                >
                  {r.icon ? <HugeiconsIcon icon={r.icon} size={20} strokeWidth={1.6} aria-hidden /> : null}
                  <span {...stylex.props(styles.rowText)}>{r.label}</span>
                  {r.code ? (
                    <span dir="ltr" {...stylex.props(styles.code)}>
                      {r.code}
                    </span>
                  ) : null}
                  {r.detail ? <span {...stylex.props(styles.detail)}>{r.detail}</span> : null}
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )

  if (!modal) {
    if (!open) return null
    return <div {...stylex.props(styles.inline)}>{box}</div>
  }

  return (
    <dialog
      ref={ref}
      aria-label={placeholder}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClose={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      {...stylex.props(styles.dialog)}
    >
      {box}
    </dialog>
  )
}

const styles = stylex.create({
  dialog: {
    boxSizing: "border-box",
    width: "100vw",
    maxWidth: "100vw",
    height: "100dvh",
    maxHeight: "100dvh",
    margin: 0,
    paddingTop: "14vh",
    paddingInline: 16,
    paddingBottom: 16,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "#1C1C1F",
    fontFamily: "inherit",
    outline: "none",
    "::backdrop": { backgroundColor: "rgba(0, 0, 0, 0.32)" },
  },
  inline: { boxSizing: "border-box", display: "flex", justifyContent: "center", width: "100%", color: "#1C1C1F", fontFamily: "inherit" },
  box: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    width: "min(560px, 100%)",
    maxHeight: "72dvh",
    marginInline: "auto",
    overflow: "hidden",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E3E3E6",
  },
  field: { display: "flex", alignItems: "center", gap: 12, flexShrink: 0, height: 52, paddingInline: 16, color: "#7A7A82" },
  input: {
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
  list: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    minHeight: 0,
    overflowY: "auto",
    padding: 8,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "#E3E3E6",
  },
  empty: { margin: 0, paddingBlock: 10, paddingInline: 8, fontSize: 14, lineHeight: 1.45, color: "#7A7A82" },
  group: { display: "flex", flexDirection: "column", gap: 2 },
  groupHead: { margin: 0, display: "flex", alignItems: "center", height: 28, paddingInline: 8, fontSize: 13, fontWeight: 500, color: "#7A7A82" },
  row: {
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    gap: 12,
    minHeight: 38,
    paddingBlock: 6,
    paddingInline: 8,
    borderRadius: 10,
    fontSize: 15,
    color: "#4A4A50",
    cursor: "pointer",
  },
  rowOn: { backgroundColor: "#F0F0F0", color: "#1C1C1F" },
  rowText: { flexGrow: 1, minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  code: { flexShrink: 0, fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace', fontSize: 12, color: "#7A7A82", fontVariantNumeric: "tabular-nums" },
  detail: { display: { default: "inline", [PHONE]: "none" }, flexShrink: 0, fontSize: 12, color: "#7A7A82", whiteSpace: "nowrap" },
})
