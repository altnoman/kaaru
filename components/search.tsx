"use client"

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react"
import { useRouter } from "next/navigation"
import * as stylex from "@stylexjs/stylex"

import { HugeiconsIcon } from "@hugeicons/react"
import { Search01Icon } from "@hugeicons/core-free-icons"

import { loadEntries, OPEN_SEARCH, rank, type Entry } from "@/lib/search-index"

// Below this the top bar has no room for the pill, so search becomes an icon button.
const NARROW = "@media (max-width: 1039px)"
const PHONE = "@media (max-width: 639px)"
const LIMIT = 60


export function Search() {
  const router = useRouter()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [active, setActive] = useState(0)
  const [mac, setMac] = useState(true)
  const listId = useId()

  const { results, loose } = useMemo(() => {
    if (!entries) return { results: [], loose: false }
    const r = rank(entries, query)
    return { results: r.results.slice(0, LIMIT), loose: r.loose }
  }, [entries, query])

  const show = useCallback(() => {
    setOpen(true)
    setFailed(false)
    loadEntries().then(setEntries, () => setFailed(true))
  }, [])
  const hide = () => setOpen(false)

  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform))
  }, [])

  // ⌘K or Ctrl+K anywhere, and "/" when not typing in a field.
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault()
        show()
      }
    }
    // openSearch() from elsewhere on the page, with any words it brings already typed.
    const onOpen = (e: Event) => {
      const words = e instanceof CustomEvent && typeof e.detail?.query === "string" ? e.detail.query : ""
      if (words) setQuery(words)
      show()
    }
    window.addEventListener("keydown", onKey)
    window.addEventListener(OPEN_SEARCH, onOpen)
    return () => {
      window.removeEventListener("keydown", onKey)
      window.removeEventListener(OPEN_SEARCH, onOpen)
    }
  }, [show])

  useEffect(() => {
    const d = dialogRef.current
    if (!d) return
    if (open && !d.open) {
      d.showModal()
      inputRef.current?.select()
    } else if (!open && d.open) d.close()
  }, [open])

  useEffect(() => setActive(0), [query])
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" })
  }, [active])

  const go = (href: string) => {
    hide()
    router.push(href)
  }

  const onInputKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault()
      setActive((i) => Math.min(results.length - 1, i + 1))
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      setActive((i) => Math.max(0, i - 1))
    } else if (e.key === "Enter" && results[active]) {
      e.preventDefault()
      go(results[active].href)
    }
  }

  const optionId = (i: number) => `${listId}-${i}`

  return (
    <>
      <button type="button" onClick={show} aria-label="Search components" aria-keyshortcuts="Meta+K Control+K /" {...stylex.props(styles.trigger)}>
        <HugeiconsIcon icon={Search01Icon} size={17} strokeWidth={1.6} />
        <span {...stylex.props(styles.triggerText)}>Search</span>
        <kbd {...stylex.props(styles.kbd)}>{mac ? "⌘K" : "Ctrl K"}</kbd>
      </button>

      <dialog
        ref={dialogRef}
        aria-label="Search components"
        onClose={hide}
        onCancel={hide}
        onClick={(e) => {
          if (e.target === dialogRef.current) hide()
        }}
        {...stylex.props(styles.dialog)}
      >
        <div
          // A press on blank space or a result would move focus out of the field and take the caret
          // with it; only real controls take focus here. Results still open on click.
          onMouseDown={(e) => {
            if (!(e.target instanceof Element) || !e.target.closest("input, button, a")) e.preventDefault()
          }}
          {...stylex.props(styles.panel)}
        >
          <div {...stylex.props(styles.field)}>
            <HugeiconsIcon icon={Search01Icon} size={17} strokeWidth={1.7} {...stylex.props(styles.fieldIcon)} />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={onInputKey}
              placeholder="Search components, looks, categories…"
              aria-label="Search components"
              role="combobox"
              aria-expanded={results.length > 0}
              aria-controls={listId}
              aria-activedescendant={results[active] ? optionId(active) : undefined}
              aria-autocomplete="list"
              autoComplete="off"
              spellCheck={false}
              {...stylex.props(styles.input)}
            />
            <kbd {...stylex.props(styles.kbd, styles.esc)}>Esc</kbd>
          </div>

          <p {...stylex.props(styles.status)} aria-live="polite">
            {failed
              ? "Couldn't load the catalog. Check your connection and try again."
              : !entries
                ? "Loading…"
                : query.trim()
                  ? loose
                    ? "No exact match · closest results"
                    : `${results.length === LIMIT ? `Top ${LIMIT}` : results.length} ${results.length === 1 ? "result" : "results"}`
                  : "Looks and categories · type to search every component"}
          </p>

          {/* tabIndex -1: an overflowing list is otherwise a tab stop, and arrows would scroll it instead of moving the highlight. */}
          <ul ref={listRef} id={listId} role="listbox" aria-label="Results" tabIndex={-1} {...stylex.props(styles.list)}>
            {results.map((r, i) => (
              <li
                key={r.href}
                id={optionId(i)}
                role="option"
                aria-selected={i === active}
                onMouseMove={() => setActive(i)}
                onClick={() => go(r.href)}
                {...stylex.props(styles.option, i === active && styles.optionOn)}
              >
                <div {...stylex.props(styles.line)}>
                  <span {...stylex.props(styles.context)}>{r.context}</span>
                  <span {...stylex.props(styles.title)}>{r.title}</span>
                  <span {...stylex.props(styles.meta)}>{r.meta}</span>
                </div>
                <p {...stylex.props(styles.detail)}>{r.detail}</p>
              </li>
            ))}
          </ul>
          {entries && query.trim() && !results.length ? (
            <p {...stylex.props(styles.empty)}>
              No components match “{query.trim()}”. Try a category like “gauge”, a look like “graphite”, or a theme like “dark”.
            </p>
          ) : null}
        </div>
      </dialog>
    </>
  )
}

const styles = stylex.create({
  trigger: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    width: { default: 216, [NARROW]: 36 },
    height: { default: 40, [NARROW]: 36 },
    paddingInline: { default: 14, [NARROW]: 0 },
    justifyContent: { default: "flex-start", [NARROW]: "center" },
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: {
      default: "var(--k-fill)",
      ":hover": "var(--k-fill-hover)",
      [NARROW]: { default: "transparent", ":hover": "var(--k-fill)" },
    },
    color: { default: "var(--k-muted)", [NARROW]: "var(--k-text)" },
    font: "inherit",
    fontSize: 14,
    cursor: "pointer",
    transitionProperty: "background-color",
    transitionDuration: "120ms",
  },
  triggerText: { display: { default: "inline", [NARROW]: "none" }, flex: 1, textAlign: "start" },
  kbd: {
    display: { default: "inline-flex", [NARROW]: "none" },
    alignItems: "center",
    fontFamily: "inherit",
    fontSize: 12,
    color: "var(--k-faint)",
  },
  esc: {
    display: "inline-flex",
    height: 24,
    paddingInline: 8,
    borderRadius: 999,
    backgroundColor: "var(--k-fill)",
  },
  dialog: {
    width: "min(640px, calc(100vw - 24px))",
    maxWidth: "none",
    maxHeight: "min(640px, calc(100dvh - 96px))",
    marginTop: { default: "12vh", [PHONE]: 12 },
    marginInline: "auto",
    padding: 0,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 20,
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-text)",
    overflow: "hidden",
    "::backdrop": { backgroundColor: "var(--k-scrim)" },
  },
  // Layout lives on an inner wrapper so the closed <dialog> stays hidden.
  panel: { display: "flex", flexDirection: "column", maxHeight: "inherit", minHeight: 0 },
  field: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    paddingInline: 18,
    height: 56,
    flexShrink: 0,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "var(--k-line)",
  },
  fieldIcon: { color: "var(--k-muted)", flexShrink: 0 },
  input: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    borderWidth: 0,
    outline: "none",
    backgroundColor: "transparent",
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 16,
    "::placeholder": { color: "var(--k-faint)" },
    "::-webkit-search-cancel-button": { display: "none" },
  },
  status: { margin: 0, paddingBlock: 10, paddingInline: 18, fontSize: 12, color: "var(--k-faint)", flexShrink: 0 },
  list: { listStyle: "none", margin: 0, padding: 8, paddingTop: 0, overflowY: "auto", overscrollBehavior: "contain", minHeight: 0 },
  option: {
    display: "flex",
    flexDirection: "column",
    gap: 3,
    paddingBlock: 10,
    paddingInline: 12,
    borderRadius: 14,
    cursor: "pointer",
  },
  optionOn: { backgroundColor: "var(--k-fill)" },
  line: { display: "flex", alignItems: "baseline", gap: 8, minWidth: 0 },
  context: { fontSize: 12, color: "var(--k-muted)", whiteSpace: "nowrap", flexShrink: 0 },
  title: { fontSize: 14, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  meta: { marginLeft: "auto", fontSize: 12, color: "var(--k-faint)", whiteSpace: "nowrap", flexShrink: 0 },
  detail: {
    margin: 0,
    fontSize: 13,
    lineHeight: 1.45,
    color: "var(--k-muted)",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  empty: { margin: 0, paddingInline: 18, paddingBottom: 18, fontSize: 13, color: "var(--k-muted)", textWrap: "pretty" },
})
