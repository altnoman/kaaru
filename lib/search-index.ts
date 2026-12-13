/**
 * The catalog as search reads it: one entry per look, category and component, built from the same
 * registry.json agents read, plus the ranking the ⌘K search and the 404 page share. Kept apart
 * from the search dialog so the 404 page can rank without loading it.
 */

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

export type Entry = {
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
export function loadEntries(): Promise<Entry[]> {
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
export function rank(entries: Entry[], query: string): { results: Entry[]; scores: number[]; loose: boolean } {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) {
    const results = entries.filter((e) => e.kind !== "variant")
    return { results, scores: results.map(() => 0), loose: false }
  }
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
  pool.sort((a, b) => b.hits - a.hits || b.score - a.score || a.e.title.localeCompare(b.e.title))
  const results = pool.map((x) => x.e)
  // Scores alongside, so a caller can tell a clear winner from an alphabetical tie-break.
  return { results, scores: pool.map((x) => x.score), loose: !exact.length && results.length > 0 }
}

export const OPEN_SEARCH = "kaaru:open-search"
/** Opens the ⌘K search from anywhere, optionally with words already typed (the 404 page passes the bad address's). */
export const openSearch = (query = "") => window.dispatchEvent(new CustomEvent(OPEN_SEARCH, { detail: { query } }))
