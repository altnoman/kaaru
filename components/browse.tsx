"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"

import { IMAGE, matchesColor, SWATCHES } from "@/lib/colors"
import { ColumnToggle, FilterPills, FilterSelect, type Option, type OptionGroup } from "./filters"
import { HeroSearch } from "./hero-search"
import { NoResults } from "./no-results"
import { PageHead } from "./page-head"
import { RailLayout } from "./rail-layout"

export type BrowseItem = {
  id: string
  family: string
  familyTitle: string
  category: string
  categoryTitle: string
  group: string
  theme: string
  density: string
  /** Lowercase words search matches against: names, look, part, tags, typeface, use. */
  text: string
  accents: string[]
  node: ReactNode
}

type Facet = "look" | "type" | "theme" | "density" | "color" | "q"
type State = Record<Facet, string>

type Props = {
  title: string
  subtitle?: ReactNode
  eyebrow?: ReactNode
  rail: ReactNode
  items: BrowseItem[]
  /** Which filters to offer; a page that is already one look or one category leaves that one out. */
  facets: Facet[]
  /** Split the grid into sections by category group (Layout, Charts…). */
  grouped?: boolean
  /** Shown under the grid, in the content column. */
  after?: ReactNode
  /** Page actions, at the start of the head's right side. */
  actions?: ReactNode
  /** Lead with a large search field and search by color instead of the page title (home). */
  hero?: boolean
  /** Look cards; while the search names a look ("dialplan"), its card leads the results. */
  looks?: { id: string; text: string; node: ReactNode }[]
}

const ALL = "all"
const EMPTY: State = { look: ALL, type: ALL, theme: ALL, density: ALL, color: ALL, q: ALL }
const PAGE = 36
const COLS_KEY = "kaaru-cols"

const PHONE = "@media (max-width: 639px)"
const TABLET = "@media (min-width: 640px) and (max-width: 1099px)"
const LAPTOP = "@media (min-width: 1100px) and (max-width: 1279px)"
const DESKTOP = "@media (min-width: 1100px)"

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

// "gauges" finds "gauge": each word may match with or without a trailing s.
const words = (q: string) =>
  q
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w))

function matches(i: BrowseItem, s: State, skip?: Facet) {
  if (skip !== "q" && s.q !== ALL && !words(s.q).every((w) => i.text.includes(w))) return false
  if (skip !== "color" && s.color !== ALL && !matchesColor(i.accents, s.color)) return false
  if (skip !== "look" && s.look !== ALL && i.family !== s.look) return false
  if (skip !== "type" && s.type !== ALL) {
    const [kind, v] = s.type.split(":")
    if (kind === "group" ? i.group !== v : i.category !== v) return false
  }
  if (skip !== "theme" && s.theme !== ALL && i.theme !== s.theme) return false
  if (skip !== "density" && s.density !== ALL && i.density !== s.density) return false
  return true
}

/** Grid of live previews with Look, Type, Theme and Density filters, counts, and 2–4 per row. */
export function Browse({ title, subtitle, eyebrow, rail, items, facets: pageFacets, grouped = false, after, actions, hero = false, looks: lookCards = [] }: Props) {
  // The hero adds free text and color to the page's filters.
  const facets = useMemo<Facet[]>(() => (hero ? [...pageFacets, "q", "color"] : pageFacets), [hero, pageFacets])
  const [state, setState] = useState<State>(EMPTY)
  const [cols, setCols] = useState(3)
  const [limit, setLimit] = useState(PAGE)
  const sentinel = useRef<HTMLDivElement>(null)

  // Filters live in the query string so a filtered view can be shared; read them once on load.
  // ready flips in the same render as the state read from the link, so the sync below never
  // writes the empty starting state over a shared link like ?color=blue.
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search)
    const next = { ...EMPTY }
    for (const f of facets) next[f] = q.get(f) ?? ALL
    setState(next)
    setReady(true)
    const saved = Number(localStorage.getItem(COLS_KEY))
    if (saved >= 2 && saved <= 4) setCols(saved)
  }, [facets])

  useEffect(() => {
    if (!ready) return
    const q = new URLSearchParams(window.location.search)
    for (const f of facets) (state[f] === ALL ? q.delete(f) : q.set(f, state[f]))
    const qs = q.toString()
    window.history.replaceState(window.history.state, "", qs ? `?${qs}` : window.location.pathname)
  }, [state, facets, ready])

  // A new search or filter shows its results from the first one. Scrolled down the old list, the
  // page jumps back so the first match sits right under the pinned filter row; already above the
  // results (say, at the hero), nothing moves. The view read from the link on load doesn't count.
  const resultsTop = useRef<HTMLDivElement>(null)
  const settled = useRef<State | null>(null)
  useEffect(() => {
    if (!ready) return
    if (!settled.current) {
      settled.current = state
      return
    }
    if (settled.current === state) return
    settled.current = state
    // The new results are in the page by now (the hero folds in a layout effect, before this).
    const top = resultsTop.current
    if (!top) return
    const row = document.querySelector<HTMLElement>("[data-pinned=row]")
    const stick = row ? (parseFloat(getComputedStyle(row).top) || 0) + row.offsetHeight : 72
    const y = top.getBoundingClientRect().top
    if (y < stick) window.scrollTo({ top: Math.max(0, window.scrollY + y - stick - 12) })
  }, [state, ready])

  const update = useCallback((facet: Facet, value: string) => {
    setState((s) => ({ ...s, [facet]: value }))
    setLimit(PAGE)
  }, [])

  const chooseCols = (n: number) => {
    setCols(n)
    try {
      localStorage.setItem(COLS_KEY, String(n))
    } catch {}
  }

  const shown = useMemo(() => items.filter((i) => matches(i, state)), [items, state])
  // Looks whose name holds every word of the search; none while the search is empty.
  const lookHits = useMemo(
    () => (state.q === ALL ? [] : lookCards.filter((l) => words(state.q).every((w) => l.text.includes(w)))),
    [lookCards, state.q],
  )
  // Names search knows, for "did you mean": every look and every type of part.
  const vocabulary = useMemo(() => [...new Set(items.flatMap((i) => [i.familyTitle, i.categoryTitle.toLowerCase()]))], [items])
  const active = facets.some((f) => f !== "q" && f !== "color" && state[f] !== ALL)

  const colorCounts = useMemo(() => {
    const out: Record<string, number> = {}
    for (const sw of SWATCHES) out[sw.id] = items.filter((i) => matches(i, state, "color") && matchesColor(i.accents, sw.id)).length
    return out
  }, [items, state])

  // Counts for each facet respect every other active filter, so a number always means
  // "this many if you pick it".
  const count = useCallback(
    (facet: Facet, test: (i: BrowseItem) => boolean) => items.filter((i) => matches(i, state, facet) && test(i)).length,
    [items, state],
  )

  const looks: Option[] = useMemo(() => {
    const seen = new Map<string, string>()
    for (const i of items) seen.set(i.family, i.familyTitle)
    return [...seen]
      .map(([value, label]) => ({ value, label, count: count("look", (i) => i.family === value) }))
      .sort((a, b) => a.label.localeCompare(b.label))
  }, [items, count])

  const types: OptionGroup[] = useMemo(() => {
    const groups = [...new Set(items.map((i) => i.group))]
    return groups.map((g) => {
      const cats = new Map<string, string>()
      for (const i of items) if (i.group === g) cats.set(i.category, i.categoryTitle)
      return {
        label: g,
        options: [
          { value: `group:${g}`, label: `All ${g.toLowerCase()}`, count: count("type", (i) => i.group === g) },
          ...[...cats].map(([id, t]) => ({ value: `cat:${id}`, label: t, count: count("type", (i) => i.category === id) })),
        ],
      }
    })
  }, [items, count])

  const valuesOf = (key: "theme" | "density") => [...new Set(items.map((i) => i[key]))].sort()
  const themes = valuesOf("theme").map((v) => ({ value: v, label: cap(v), count: count("theme", (i) => i.theme === v) }))
  const densities = valuesOf("density").map((v) => ({ value: v, label: cap(v), count: count("density", (i) => i.density === v) }))

  const visible = grouped ? shown : shown.slice(0, limit)
  const more = shown.length - visible.length

  // Load the next page as the end of the grid scrolls into view; the button stays for keyboards.
  useEffect(() => {
    const el = sentinel.current
    if (!el || !more) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setLimit((l) => l + PAGE), { rootMargin: "800px" })
    io.observe(el)
    return () => io.disconnect()
  }, [more])

  // How many of the row's own filters are on, for the clear button's label.
  const onCount = facets.filter((f) => f !== "q" && f !== "color" && state[f] !== ALL).length
  const clearAll = (where: "start" | "end") =>
    active ? (
      <button
        type="button"
        onClick={() => {
          for (const f of facets) if (f !== "q" && f !== "color") update(f, ALL)
        }}
        aria-label={`Clear ${onCount} ${onCount === 1 ? "filter" : "filters"}`}
        data-tip="Show every component again"
        {...stylex.props(styles.clear, where === "start" ? styles.clearStart : styles.clearEnd)}
      >
        <HugeiconsIcon icon={Cancel01Icon} size={14} strokeWidth={2} />
        Clear {onCount} {onCount === 1 ? "filter" : "filters"}
      </button>
    ) : null

  const toolbar = (
    <>
      {clearAll("start")}
      {facets.includes("look") ? (
        <FilterSelect label="Look" allLabel="All looks" search="Search looks" total={count("look", () => true)} value={state.look} onChange={(v) => update("look", v)} options={looks} />
      ) : null}
      {facets.includes("type") ? (
        <FilterSelect label="Part" allLabel="All parts" search="Search parts" total={count("type", () => true)} value={state.type} onChange={(v) => update("type", v)} groups={types} />
      ) : null}
      {facets.includes("theme") && themes.length > 1 ? (
        <FilterPills label="Theme" value={state.theme} onChange={(v) => update("theme", v)} options={themes} />
      ) : null}
      {facets.includes("density") && densities.length > 1 ? (
        <FilterPills label="Density" value={state.density} onChange={(v) => update("density", v)} options={densities} />
      ) : null}
    </>
  )

  const grid = (list: BrowseItem[]) => (
    <ul {...stylex.props(styles.grid, cols === 2 ? styles.cols2 : cols === 4 ? styles.cols4 : styles.cols3)}>
      {list.map((i) => (
        <li key={i.id} {...stylex.props(styles.cell)}>
          {i.node}
        </li>
      ))}
    </ul>
  )

  const sections = grouped
    ? [...new Set(visible.map((i) => i.group))].map((g) => ({ group: g, list: visible.filter((i) => i.group === g) }))
    : []

  return (
    <>
      {hero ? (
        <HeroSearch
          title={title}
          subtitle={typeof subtitle === "string" ? subtitle : ""}
          query={state.q === ALL ? "" : state.q}
          onQuery={(q) => update("q", q.trim() ? q : ALL)}
          color={state.color}
          onColor={(c) => update("color", c)}
          colorCounts={colorCounts}
          countColor={(c) => items.filter((i) => matches(i, state, "color") && matchesColor(i.accents, c)).length}
          onImage={({ colors, theme }) => {
            const color = `${IMAGE}${colors.join(",")}`
            // Light or dark only narrows when something is left; otherwise the colors decide alone.
            const kept = items.some((i) => matches(i, { ...state, color, theme }))
            setState((st) => ({ ...st, color, theme: kept ? theme : ALL }))
            setLimit(PAGE)
          }}
        />
      ) : (
      <PageHead
        title={title}
        subtitle={subtitle}
        eyebrow={eyebrow}
        side={actions}
      />
      )}

      <RailLayout
        rail={rail}
        toolbar={toolbar}
        toolbarEnd={
          <>
            {clearAll("end")}
            <p {...stylex.props(styles.showing)} aria-live="polite">
              {shown.length} {shown.length === 1 ? "component" : "components"}
            </p>
            <div {...stylex.props(styles.colsSlot)}>
              <ColumnToggle value={cols} onChange={chooseCols} />
            </div>
          </>
        }
      >
        <div ref={resultsTop} aria-hidden data-results-top="" {...stylex.props(styles.resultsTop)} />
        {lookHits.length > 0 ? (
          <section aria-labelledby="look-hits" {...stylex.props(styles.section)}>
            <h2 id="look-hits" {...stylex.props(styles.sectionTitle)}>
              {lookHits.length === 1 ? "Look" : "Looks"}
              <span {...stylex.props(styles.sectionCount)}>{lookHits.length}</span>
            </h2>
            <ul {...stylex.props(styles.grid, cols === 2 ? styles.cols2 : cols === 4 ? styles.cols4 : styles.cols3)}>
              {lookHits.map((l) => (
                <li key={l.id} {...stylex.props(styles.cell)}>
                  {l.node}
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {shown.length === 0 ? (
          <NoResults
            query={state.q === ALL ? "" : state.q}
            vocabulary={vocabulary}
            countFor={(q) => items.filter((i) => matches(i, { ...state, q })).length}
            withoutFilters={state.q === ALL ? 0 : items.filter((i) => matches(i, { ...EMPTY, q: state.q })).length}
            filtersOn={active || state.color !== ALL}
            onQuery={(q) => update("q", q.trim() ? q : ALL)}
            onClearFilters={() => {
              setState((st) => ({ ...EMPTY, q: st.q }))
              setLimit(PAGE)
            }}
          />
        ) : grouped ? (
          sections.map((s) => (
            <section key={s.group} aria-labelledby={`group-${s.group}`} {...stylex.props(styles.section)}>
              <h2 id={`group-${s.group}`} {...stylex.props(styles.sectionTitle)}>
                {s.group}
                <span {...stylex.props(styles.sectionCount)}>{s.list.length}</span>
              </h2>
              {grid(s.list)}
            </section>
          ))
        ) : (
          grid(visible)
        )}

        {more > 0 ? (
          <div ref={sentinel} {...stylex.props(styles.moreRow)}>
            <button type="button" onClick={() => setLimit((l) => l + PAGE)} {...stylex.props(styles.more)}>
              Show more <span {...stylex.props(styles.moreCount)}>{more} left</span>
            </button>
          </div>
        ) : null}

        {after}
      </RailLayout>
    </>
  )
}

const styles = stylex.create({
  showing: {
    margin: 0,
    fontSize: 13,
    lineHeight: "20px",
    color: "var(--k-muted)",
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  resultsTop: { height: 0 },
  colsSlot: { display: { default: "none", [DESKTOP]: "block" } },
  grid: { listStyle: "none", margin: 0, padding: 0, display: "grid", columnGap: 20, rowGap: 32 },
  cols2: { gridTemplateColumns: { default: "repeat(2, minmax(0, 1fr))", [PHONE]: "minmax(0, 1fr)" } },
  cols3: {
    gridTemplateColumns: {
      default: "repeat(3, minmax(0, 1fr))",
      [TABLET]: "repeat(2, minmax(0, 1fr))",
      [PHONE]: "minmax(0, 1fr)",
    },
  },
  cols4: {
    gridTemplateColumns: {
      default: "repeat(4, minmax(0, 1fr))",
      [LAPTOP]: "repeat(3, minmax(0, 1fr))",
      [TABLET]: "repeat(2, minmax(0, 1fr))",
      [PHONE]: "minmax(0, 1fr)",
    },
  },
  cell: { display: "flex", minWidth: 0 },
  section: { display: "flex", flexDirection: "column", gap: 16, marginBottom: 24 },
  sectionTitle: {
    margin: 0,
    display: "flex",
    alignItems: "baseline",
    gap: 8,
    fontSize: 18,
    fontWeight: 500,
    letterSpacing: "-0.01em",
  },
  sectionCount: { fontSize: 13, fontWeight: 400, color: "var(--k-faint)", fontVariantNumeric: "tabular-nums" },
  // Solid, beside the count it changes: easy to find, and pinned with the row as the grid scrolls.
  clear: {
    flexShrink: 0,
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 32,
    paddingLeft: 10,
    paddingRight: 14,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: "var(--k-text)",
    color: "var(--k-canvas)",
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: "nowrap",
    cursor: "pointer",
    ":focus-visible": { outline: "2px solid var(--k-focus)", outlineOffset: 2 },
  },
  // Wide screens show it at the right, by the count; narrow ones, whose row scrolls sideways, first.
  clearStart: { display: { default: "none", "@media (max-width: 859px)": "inline-flex" } },
  clearEnd: { display: { default: "inline-flex", "@media (max-width: 859px)": "none" } },
  empty: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    paddingBlock: 64,
    paddingInline: 24,
    borderRadius: 20,
    backgroundColor: "var(--k-fill)",
    textAlign: "center",
  },
  emptyTitle: { margin: 0, fontSize: 16, fontWeight: 500 },
  emptyText: { margin: 0, fontSize: 14, color: "var(--k-muted)" },
  moreRow: { display: "flex", justifyContent: "center", paddingTop: 8 },
  more: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    height: 40,
    paddingInline: 18,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
  },
  moreCount: { fontWeight: 400, color: "var(--k-faint)" },
})
