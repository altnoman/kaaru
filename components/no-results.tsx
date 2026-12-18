"use client"

import * as stylex from "@stylexjs/stylex"
import { track } from "@/lib/account"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon, GithubIcon } from "@hugeicons/core-free-icons"

import { GlassArt } from "./glass-art"

const REPO = "https://github.com/rakibulism/kaaru"
/** How to send a component in, for people who'd rather build it than wait. */
export const CONTRIBUTE = `${REPO}/blob/main/CONTRIBUTING.md#send-in-a-component`

// Searches known to land on plenty, offered when a search finds nothing. Shown only if they
// still find something under the current filters.
export const TRIES = ["sidebars", "line charts", "dark gauges", "payment cards", "tables", "tab bars", "kpi", "drawers"]

type Props = {
  query: string
  /** Names search knows (looks and types), for "did you mean". */
  vocabulary: string[]
  /** How many components a search would show under the current filters. */
  countFor: (q: string) => number
  /** Components the search finds with every filter off; above 0, the filters are what hide them. */
  withoutFilters: number
  filtersOn: boolean
  onQuery: (q: string) => void
  onClearFilters: () => void
}

function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = cur
    }
  }
  return row[b.length]
}

/** Close spellings of the search among the names Kaaru knows, best first. */
export function nearby(query: string, vocabulary: string[]) {
  const q = query.toLowerCase().trim()
  if (q.length < 2) return []
  const scored = vocabulary
    .map((term) => {
      const t = term.toLowerCase()
      // Compare with the whole name and with its start, so "gaug" finds "gauges" and "graphit" "Graphite".
      const d = Math.min(distance(q, t), distance(q, t.slice(0, q.length)) + 0.5)
      return { term, d }
    })
    .filter((x) => x.d <= Math.max(1, Math.floor(q.length / 3)) + 0.5 && x.term.toLowerCase() !== q)
    .sort((a, b) => a.d - b.d || a.term.length - b.term.length)
  return [...new Set(scored.map((x) => x.term))].slice(0, 5)
}

/**
 * A row of books with one taken out, the book beside the gap leaning into it, so "not here" reads
 * before any words do. The title under it names the search.
 */
function EmptyShelf() {
  return <GlassArt name="shelf" size={96} {...stylex.props(styles.shelf)} />
}

/**
 * What a search that finds nothing shows: first whether the filters are hiding matches, then
 * names close to what was typed, then searches that work, then a way to ask for the part.
 */
export function NoResults({ query, vocabulary, countFor, withoutFilters, filtersOn, onQuery, onClearFilters }: Props) {
  const q = query.trim()

  // No words, only filters (a color, a theme…): the one way out is fewer filters.
  if (!q) {
    return (
      <div {...stylex.props(styles.panel)}>
        <p {...stylex.props(styles.title)}>Nothing matches these filters</p>
        <p {...stylex.props(styles.text)}>This mix of filters leaves no components. Clear them and start from everything.</p>
        <div {...stylex.props(styles.actions)}>
          <button type="button" onClick={onClearFilters} {...stylex.props(styles.primary)}>
            Clear filters
          </button>
        </div>
      </div>
    )
  }

  if (filtersOn && withoutFilters > 0) {
    return (
      <div {...stylex.props(styles.panel)}>
        <p {...stylex.props(styles.title)}>“{q}” is hidden by your filters</p>
        <p {...stylex.props(styles.text)}>
          {withoutFilters} {withoutFilters === 1 ? "component matches" : "components match"} it with your filters off.
        </p>
        <div {...stylex.props(styles.actions)}>
          <button type="button" onClick={onClearFilters} {...stylex.props(styles.primary)}>
            Show all {withoutFilters}
          </button>
        </div>
      </div>
    )
  }

  const close = nearby(q, vocabulary)
    .map((t) => ({ t, n: countFor(t) }))
    .filter((x) => x.n > 0)
  const tries = TRIES.map((t) => ({ t, n: countFor(t) }))
    .filter((x) => x.n > 0 && !close.some((c) => c.t.toLowerCase() === x.t))
    .slice(0, 6)
  const issue = requestHref(q, `Searched Kaaru for “${q}” and found nothing.`)

  return (
    <div {...stylex.props(styles.panel)}>
      <EmptyShelf />
      <p {...stylex.props(styles.title)}>Nothing called “{q}” yet</p>
      <p {...stylex.props(styles.text)}>
        {close.length ? "Maybe a spelling away from something here." : "Kaaru names parts by what they are, like sidebars or gauges, and looks by name."}
      </p>

      {close.length ? (
        <div {...stylex.props(styles.group)}>
          <p {...stylex.props(styles.label)}>Did you mean</p>
          <div {...stylex.props(styles.chips)}>
            {close.map(({ t, n }) => (
              <button key={t} type="button" onClick={() => onQuery(t)} {...stylex.props(styles.chip, styles.chipStrong)}>
                {t}
                <span {...stylex.props(styles.count)}>{n}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {tries.length ? (
        <div {...stylex.props(styles.group)}>
          <p {...stylex.props(styles.label)}>{close.length ? "Or try" : "Try one of these"}</p>
          <div {...stylex.props(styles.chips)}>
            {tries.map(({ t, n }) => (
              <button key={t} type="button" onClick={() => onQuery(t)} {...stylex.props(styles.chip)}>
                {t}
                <span {...stylex.props(styles.count)}>{n}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <RequestCard
        title={`Need “${q.length > 28 ? `${q.slice(0, 28)}…` : q}”? Ask for it.`}
        text="Kaaru is open source. A request opens a GitHub issue with your search filled in; add what it's for."
        href={issue}
        secondary={{ label: "Clear search", onClick: () => onQuery("") }}
      />
    </div>
  )
}

/**
 * A GitHub issue link for a part Kaaru doesn't have, so the library grows from what people look for.
 * Opens the repo's component request form (.github/ISSUE_TEMPLATE) with the part and how the gap was
 * found already filled in; fields are matched by their ids there.
 */
export function requestHref(part: string, foundBy: string) {
  return `${REPO}/issues/new?${new URLSearchParams({ template: "component-request.yml", title: `Component request: ${part}`, part, context: foundBy })}`
}

/** The way forward when Kaaru lacks something: ask for it, as a GitHub issue. */
export function RequestCard({ title, text, href, secondary, flush = false }: { title: string; text: string; href: string; secondary?: { label: string; onClick: () => void }; flush?: boolean }) {
  return (
    <div {...stylex.props(styles.request, flush && styles.requestFlush)}>
      <span aria-hidden {...stylex.props(styles.requestIcon)}>
        <HugeiconsIcon icon={GithubIcon} size={22} strokeWidth={1.6} />
      </span>
      <div {...stylex.props(styles.requestBody)}>
        <p {...stylex.props(styles.requestTitle)}>{title}</p>
        <p {...stylex.props(styles.requestText)}>
          {text}{" "}
          <a href={CONTRIBUTE} target="_blank" rel="noreferrer" {...stylex.props(styles.requestInline)}>
            Or build it and send it in
          </a>
          .
        </p>
      </div>
      <div {...stylex.props(styles.requestActions)}>
        <a href={href} target="_blank" rel="noreferrer" data-tip="Opens a new GitHub issue" onClick={() => track("requested", { what: title.slice(0, 100) })} {...stylex.props(styles.requestButton)}>
          Request it
          <HugeiconsIcon icon={ArrowUpRight01Icon} size={16} strokeWidth={1.8} />
        </a>
        {secondary ? (
          <button type="button" onClick={secondary.onClick} {...stylex.props(styles.requestLink)}>
            {secondary.label}
          </button>
        ) : null}
      </div>
    </div>
  )
}

const styles = stylex.create({
  panel: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 8,
    paddingBlock: { default: 40, "@media (max-width: 639px)": 28 },
    paddingInline: { default: 40, "@media (max-width: 639px)": 20 },
    borderRadius: 24,
    backgroundColor: "var(--k-fill)",
  },
  title: { margin: 0, fontSize: 22, lineHeight: "28px", fontWeight: 500, letterSpacing: "-0.01em", color: "var(--k-text)", overflowWrap: "anywhere" },
  text: { margin: 0, maxWidth: 520, fontSize: 14, lineHeight: "21px", color: "var(--k-muted)" },
  actions: { display: "flex", gap: 12, marginTop: 12 },
  group: { display: "flex", flexDirection: "column", gap: 10, marginTop: 20 },
  label: { margin: 0, fontSize: 12, lineHeight: "16px", color: "var(--k-faint)" },
  chips: { display: "flex", flexWrap: "wrap", gap: 8 },
  chip: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    height: 36,
    paddingInline: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: { default: "var(--k-line)", ":hover": "var(--k-line-strong)" },
    borderRadius: 999,
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 14,
    cursor: "pointer",
    transitionProperty: "border-color",
    transitionDuration: "120ms",
    ":focus-visible": { outline: "2px solid var(--k-focus)", outlineOffset: 2 },
  },
  chipStrong: { fontWeight: 500 },
  count: { fontSize: 12, color: "var(--k-faint)", fontVariantNumeric: "tabular-nums" },
  // The books start 46px into the drawing's canvas: pulled left by that, they line up with the title.
  shelf: { marginLeft: -46, marginBottom: 8 },
  // The way forward when nothing fits: inverted, so it is the one thing the eye lands on last.
  request: {
    alignSelf: "stretch",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 16,
    marginTop: 28,
    padding: { default: 20, "@media (max-width: 639px)": 16 },
    borderRadius: 18,
    backgroundColor: "var(--k-text)",
    color: "var(--k-canvas)",
  },
  requestFlush: { marginTop: 0 },
  requestIcon: {
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    width: 44,
    height: 44,
    borderRadius: 999,
    backgroundColor: "color-mix(in srgb, var(--k-canvas) 14%, transparent)",
  },
  requestBody: { flex: "1 1 260px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 },
  requestTitle: { margin: 0, fontSize: 16, lineHeight: "22px", fontWeight: 500, overflowWrap: "anywhere" },
  requestText: { margin: 0, fontSize: 13, lineHeight: "19px", opacity: 0.72 },
  requestInline: { color: "inherit", textDecoration: "underline", textUnderlineOffset: 3 },
  requestActions: { display: "flex", alignItems: "center", gap: 16 },
  requestButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 40,
    paddingInline: 18,
    borderRadius: 999,
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-text)",
    fontSize: 14,
    fontWeight: 500,
    textDecoration: "none",
    whiteSpace: "nowrap",
    ":focus-visible": { outline: "2px solid var(--k-canvas)", outlineOffset: 2 },
  },
  requestLink: {
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "inherit",
    opacity: { default: 0.72, ":hover": 1 },
    font: "inherit",
    fontSize: 14,
    whiteSpace: "nowrap",
    cursor: "pointer",
  },
  primary: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 40,
    paddingInline: 18,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: "var(--k-text)",
    color: "var(--k-canvas)",
    font: "inherit",
    fontSize: 14,
    fontWeight: 500,
    textDecoration: "none",
    whiteSpace: "nowrap",
    cursor: "pointer",
    ":focus-visible": { outline: "2px solid var(--k-focus)", outlineOffset: 2 },
  },
  textLink: {
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "var(--k-muted)",
    font: "inherit",
    fontSize: 14,
    textDecoration: { default: "none", ":hover": "underline" },
    textUnderlineOffset: 3,
    cursor: "pointer",
  },
})
