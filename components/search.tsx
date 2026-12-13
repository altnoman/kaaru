"use client"

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react"
import { useRouter } from "next/navigation"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Search01Icon } from "@hugeicons/core-free-icons"

// Below this the top bar has no room for the pill, so search becomes an icon button.
const NARROW = "@media (max-width: 1039px)"
const PHONE = "@media (max-width: 639px)"
const LIMIT = 60

type ManifestVariant = {
  id: string
  title: string
  description: string
  useWhen?: string[]
  tags: { theme: string; density: string; style?: string[] }
  fonts?: string[]
}
type ManifestCategory = { id: string; title: string; group: string; description: string; variants: ManifestVariant[] }
type ManifestFamily = { id: string; title: string; count: number; themes: string[] }
type Manifest = { categories: ManifestCategory[]; families?: ManifestFamily[] }

type Entry = {
  kind: "look" | "category" | "variant"
  href: string
  title: string
  context: string
  detail: string
  meta: string
  /** Lowercased fields, highest weight first. */
  fields: [string, number][]
}

// The manifest is the same file agents read; fetch it once, on first open.
let cache: Promise<Entry[]> | null = null
function loadEntries(): Promise<Entry[]> {
  cache ??= fetch("/registry.json")
    .then((r) => r.json() as Promise<Manifest>)
    .then((m) => [
      // Looks first: "graphite" or "hookflash" should land on the whole family.
      ...(m.families ?? []).map((f) => ({
        kind: "look" as const,
        href: `/looks/${f.id}`,
        title: f.title,
        context: "Look",
        detail: `Every part drawn in the ${f.title} look, ${f.themes.join(" and ")}.`,
        meta: `${f.count} ${f.count === 1 ? "component" : "components"}`,
        fields: [
          [f.title.toLowerCase(), 7],
          [f.id, 6],
          [["look", "family", ...f.themes].join(" "), 2],
        ] as [string, number][],
      })),
      ...m.categories.flatMap((c) => [
        {
          kind: "category" as const,
          href: `/${c.id}`,
          title: c.title,
          context: c.group,
          detail: c.description,
          meta: `${c.variants.length} ${c.variants.length === 1 ? "variant" : "variants"}`,
          fields: [
            [c.title.toLowerCase(), 6],
            [c.id, 5],
            [c.group.toLowerCase(), 2],
            [c.description.toLowerCase(), 1],
          ] as [string, number][],
        },
        ...c.variants.map((v) => ({
          kind: "variant" as const,
          href: `/${v.id}`,
          title: v.title,
          context: c.title,
          detail: v.description,
          meta: [v.tags.theme, v.tags.density].join(" · "),
          fields: [
            [v.title.toLowerCase(), 6],
            [c.title.toLowerCase(), 5],
            [v.id, 4],
            [[v.tags.theme, v.tags.density, ...(v.tags.style ?? []), ...(v.fonts ?? [])].join(" ").toLowerCase(), 3],
            [v.description.toLowerCase(), 1],
            [(v.useWhen ?? []).join(" ").toLowerCase(), 1],
          ] as [string, number][],
        })),
      ]),
    ])
    .catch((e) => {
      cache = null
      throw e
    })
  return cache
}

/**
 * Every word must match somewhere; matches in titles and at word starts count most. When nothing
 * matches every word, the closest results (most words matched) come back instead, marked loose.
 */
function rank(entries: Entry[], query: string): { results: Entry[]; loose: boolean } {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return { results: entries.filter((e) => e.kind !== "variant"), loose: false }
  const scored: { e: Entry; score: number; hits: number }[] = []
  for (const e of entries) {
    let score = 0
    let hits = 0
    for (const w of words) {
      let best = 0
      for (const [text, weight] of e.fields) {
        const at = text.indexOf(w)
        if (at < 0) continue
        const startsWord = at === 0 || /[\s/·,-]/.test(text[at - 1])
        best = Math.max(best, weight * (startsWord ? 2 : 1))
      }
      if (best) hits++
      score += best
    }
    if (hits) scored.push({ e, score: score + (e.kind === "look" ? 4 : e.kind === "category" ? 3 : 0), hits })
  }
  const exact = scored.filter((x) => x.hits === words.length)
  const pool = exact.length ? exact : scored
  const results = pool.sort((a, b) => b.hits - a.hits || b.score - a.score || a.e.title.localeCompare(b.e.title)).map((x) => x.e)
  return { results, loose: !exact.length && results.length > 0 }
}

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
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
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
        <div {...stylex.props(styles.panel)}>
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

          <ul ref={listRef} id={listId} role="listbox" aria-label="Results" {...stylex.props(styles.list)}>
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
  list: { listStyle: "none", margin: 0, padding: 8, paddingTop: 0, overflowY: "auto", minHeight: 0 },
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
