"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

const REPO = "https://github.com/rakibulism/kaaru"

// Searches known to land on plenty, offered when a search finds nothing. Shown only if they
// still find something under the current filters.
const TRIES = ["sidebars", "line charts", "dark gauges", "payment cards", "tables", "tab bars", "kpi", "drawers"]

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
function nearby(query: string, vocabulary: string[]) {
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
  const issue = `${REPO}/issues/new?${new URLSearchParams({
    title: `Component request: ${q}`,
    body: `I searched Kaaru for “${q}” and found nothing.\n\nWhat I need it for:\n\nA screenshot or link of something like it:\n`,
  })}`

  return (
    <div {...stylex.props(styles.panel)}>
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

      <div {...stylex.props(styles.request)}>
        <p {...stylex.props(styles.requestText)}>
          <span {...stylex.props(styles.requestLead)}>Still missing?</span> Kaaru is open source. Ask for “{q}” and it can be drawn into a look.
        </p>
        <div {...stylex.props(styles.requestActions)}>
          <a href={issue} target="_blank" rel="noreferrer" {...stylex.props(styles.primary)}>
            Request “{q.length > 24 ? `${q.slice(0, 24)}…` : q}”
            <HugeiconsIcon icon={ArrowUpRight01Icon} size={16} strokeWidth={1.8} />
          </a>
          <button type="button" onClick={() => onQuery("")} {...stylex.props(styles.textLink)}>
            Clear search
          </button>
        </div>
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
  request: {
    alignSelf: "stretch",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    marginTop: 28,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "var(--k-line)",
  },
  requestText: { margin: 0, flex: "1 1 280px", fontSize: 14, lineHeight: "21px", color: "var(--k-muted)" },
  requestLead: { color: "var(--k-text)", fontWeight: 500 },
  requestActions: { display: "flex", alignItems: "center", gap: 16 },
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
