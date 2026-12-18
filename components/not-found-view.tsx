"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useMemo, useState, useSyncExternalStore } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon, Search01Icon } from "@hugeicons/core-free-icons"

import { loadEntries, openSearch, rank, type Entry } from "@/lib/search-index"

import { ErrorArt, useMatchArt } from "./error-art"

const PHONE = "@media (max-width: 639px)"

// Route words that name a section, not a component; they would match every look or file.
const ROUTE = new Set(["r", "looks", "u"])
// Bits of a URL that say nothing about which component was meant.
const NOISE = new Set(["json", "html", "htm", "php", "tsx", "jsx", "index", "www", "page", "pages", "kaaru", "look"])
// Enough for any real address; a pasted paragraph stays cheap to read and short to show.
const MAX_SEGMENTS = 8
const MAX_TOKENS = 12
const MAX_WORDS = 6

const noop = () => () => {}

function decode(path: string) {
  try {
    return decodeURIComponent(path)
  } catch {
    return path
  }
}

/** The path's segments, lowercased, without a trailing extension or a leading route word. */
function segmentsOf(pathname: string) {
  const segs = decode(pathname)
    .toLowerCase()
    .replace(/\.(json|tsx|jsx|ts|js|html?)$/, "")
    .split("/")
    .filter(Boolean)
    .slice(0, MAX_SEGMENTS)
  const route = segs[0] && ROUTE.has(segs[0]) ? segs.shift()! : null
  return { segs, route }
}

type Token = { t: string; seg: number }
const SPLIT = /[-_.+\s]+/

const tokensOf = (segs: string[]): Token[] =>
  segs.flatMap((s, seg) => s.split(SPLIT).filter(Boolean).map((t) => ({ t, seg }))).slice(0, MAX_TOKENS)

/** "gauges" → "gauge", but not "glass" → "glas" or "status" → "statu". */
const singular = (w: string) => (w.length > 3 && /[^sui]s$/.test(w) ? w.slice(0, -1) : w)
/** Separators don't count when comparing names: "side-bar", "sidebar" and "side_bar" are one word. */
const flat = (w: string) => w.replace(/[-_.+\s]/g, "")

/** The words a person would search for, as they wrote them: shown in the button and typed into search. */
const wordsOf = (segs: string[]) =>
  tokensOf(segs)
    .map((x) => x.t)
    .filter((w) => w.length > 1 && !NOISE.has(w))
    .slice(0, MAX_WORDS)

/** Edit distance where swapping two neighbors counts as one typo ("guage" is one from "gauge"). */
function distance(a: string, b: string) {
  let before: number[] = []
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], before[j - 2] + 1)
    }
    before = prev
    prev = cur
  }
  return prev[b.length]
}

type Hit = { id: string; d: number; segs: number[]; used: Token[] }

/** The id a word names exactly: as written, with or without a trailing "s", separators ignored. */
function exactIn(word: string, ids: string[]) {
  const forms = new Set([word, word.replace(/s$/, ""), `${word}s`].map(flat))
  return ids.find((id) => forms.has(flat(id)))
}

const sorted = (w: string) => [...w].sort().join("")
const typos = (w: string) => (w.length <= 5 ? 1 : 2)

/**
 * How many typos turn one name part into another, if it's few enough to be a typo at all. Short
 * parts must match exactly. Four-letter parts only allow a swap or a dropped letter ("tabe" →
 * table): one changed letter turns "last" into "list" and "care" into "card", a guess, not a typo.
 */
function partTypos(a: string, b: string, anchored = false) {
  if (a === b) return 0
  // A short part is only trusted next to a part that matched exactly ("tab-ba" → tab-bar).
  if (a.length < 4) return anchored && a.length > 1 && distance(a, b) === 1 ? 1 : undefined
  const d = distance(a, b)
  if (d > typos(a)) return undefined
  if (a.length === 4 && sorted(a) !== sorted(b) && b.length !== 5) return undefined
  return d
}

/**
 * The id a word names through a typo, counted part by part for hyphenated names ("mobil-header"
 * is one typo from mobile-header, and "pie-chart" is nowhere near chart-line). A tie between two
 * ids is no answer.
 */
function typoIn(word: string, ids: string[]): { id: string; d: number } | undefined {
  const wp = word.split("-")
  let best: { id: string; d: number } | undefined
  let tie = false
  for (const id of ids) {
    const ip = id.split("-")
    let d: number | undefined = 0
    if (wp.length === ip.length) {
      const anchored = wp.length > 1 && wp.some((w, i) => w === ip[i])
      for (let i = 0; i < wp.length && d !== undefined; i++) {
        const part = partTypos(wp[i], ip[i], anchored)
        d = part === undefined ? undefined : d + part
      }
      if (d !== undefined && d > typos(flat(word))) d = undefined
    } else d = partTypos(flat(word), flat(id))
    if (!d) continue
    if (!best || d < best.d) {
      best = { id, d }
      tie = false
    } else if (d === best.d) tie = true
  }
  return tie ? undefined : best
}

const typoOf = (word: string, ids: string[]) => typoIn(singular(word), ids) ?? typoIn(word, ids)

/**
 * The category an address names, wherever it sits: "/sidebar/x", "/ui/sidebar/x", "/x/sidebar",
 * "/sidebar-x", "/line-chart", "/charts/line" and "/tallies" (a category's title) all work. Whole
 * segments and word pairs come first, exactly and then with a typo, so "mobil-header" finds
 * Mobile headers before "header" alone finds Headers; then single words, a word that is part of
 * only one category ("stat" → Stat rows), and last a typo in a single word.
 */
function findCategory(segs: string[], tokens: Token[], catIds: string[], aliases: Map<string, string>): Hit | undefined {
  const whole = segs.map((s, seg) => ({ c: s.replace(/[_.+\s]+/g, "-"), segs: [seg], used: tokens.filter((x) => x.seg === seg) }))
  const pairs = tokens.slice(1).flatMap((b, i) => {
    const a = tokens[i]
    const segsOf = [...new Set([a.seg, b.seg])]
    return [
      { c: `${singular(a.t)}-${singular(b.t)}`, segs: segsOf, used: [a, b] },
      { c: `${singular(b.t)}-${singular(a.t)}`, segs: segsOf, used: [a, b] },
    ]
  })
  const singles = tokens.map((x) => ({ c: x.t, segs: [x.seg], used: [x] }))
  const named = (c: string) => exactIn(c, catIds) ?? aliases.get(flat(c)) ?? aliases.get(flat(singular(c)))

  for (const x of [...whole, ...pairs]) {
    const id = named(x.c)
    if (id) return { id, d: 0, segs: x.segs, used: x.used }
  }
  for (const x of [...whole, ...pairs]) {
    const hit = typoOf(x.c, catIds)
    if (hit) return { ...hit, segs: x.segs, used: x.used }
  }
  for (const x of singles) {
    const id = named(x.c)
    if (id) return { id, d: 0, segs: x.segs, used: x.used }
  }
  for (const x of singles) {
    const t = singular(x.c)
    const fits = catIds.filter((id) => id.includes("-") && id.split("-").includes(t))
    if (fits.length === 1) return { id: fits[0], d: 1, segs: x.segs, used: x.used }
  }
  for (const x of singles) {
    const hit = typoOf(x.c, catIds)
    if (hit) return { ...hit, segs: x.segs, used: x.used }
  }
  return undefined
}

/**
 * The look an address names. Joined neighbors count as one name ("dial-tone" is Dialtone). Look
 * names are made-up words, so a typo only counts when it is one letter off and starts the same
 * way; and a word that belongs to a category name ("line", "bar") never stands in for a look.
 */
function findLook(tokens: Token[], lookIds: string[], catParts: Set<string>): Hit | undefined {
  for (let i = 0; i + 1 < tokens.length; i++) {
    const [a, b] = [tokens[i], tokens[i + 1]]
    if (a.seg !== b.seg) continue
    const id = exactIn(a.t + b.t, lookIds)
    if (id) return { id, d: 0, segs: [a.seg], used: [a, b] }
  }
  for (const x of tokens) {
    const id = exactIn(x.t, lookIds)
    if (id) return { id, d: 0, segs: [x.seg], used: [x] }
  }
  for (const x of tokens) {
    if (catParts.has(x.t) || catParts.has(singular(x.t))) continue
    const hit = typoIn(x.t, lookIds)
    if (hit && hit.d === 1 && hit.id.slice(0, 3) === x.t.slice(0, 3)) return { ...hit, segs: [x.seg], used: [x] }
  }
  return undefined
}

/**
 * The component named by the segment right after the category, for the few whose id is more than
 * a look name ("/list/wallboard-queue" is Wallboard queues, not the Wallboard list).
 */
function findVariant(segs: string[], order: number[], slugs: string[]) {
  for (const seg of order) {
    const c = segs[seg]?.replace(/[_.+\s]+/g, "-")
    const id = c ? exactIn(c, slugs) : undefined
    if (id) return { id, d: 0, seg }
  }
  for (const seg of order) {
    const c = segs[seg]?.replace(/[_.+\s]+/g, "-")
    const hit = c ? typoOf(c, slugs) : undefined
    if (hit) return { ...hit, seg }
  }
  return undefined
}

const startsWordIn = (text: string, word: string) => {
  const at = text.indexOf(word)
  return at === 0 || (at > 0 && /[\s/·,-]/.test(text[at - 1]))
}

type Suggestion = {
  best?: Entry
  more: Entry[]
  /** Every name in the address matched exactly, and nothing in it went unexplained. */
  sure: boolean
  /** The address's names as the catalog spells them ("gauge hookflash"), for searching. */
  fixed: string
}

/** Descriptions read "what it is: how it's drawn"; the card only needs the first half. */
const summary = (detail: string) => {
  const head = detail.split(/:\s/)[0]
  return head.length >= 20 && head.length < detail.length ? `${head}.` : detail
}

/**
 * What the address most likely meant. Paths are read the way the site builds them first
 * (/category/look, /looks/look, /r/category/look.json), so "/sidebars/old-graphite" lands on the
 * Graphite sidebar; then the words left over, keeping only results that start a word in a title or
 * id, so a word buried in some description never passes for the answer. When two results score
 * the same, neither is crowned: they are listed side by side.
 */
function suggest(entries: Entry[], pathname: string): Suggestion {
  const { segs, route } = segmentsOf(pathname)
  const byHref = new Map(entries.map((e) => [e.href, e]))
  const cats = entries.filter((e) => e.kind === "category")
  const catIds = cats.map((e) => e.href.slice(1))
  const aliases = new Map(cats.map((e) => [flat(e.title.toLowerCase()), e.href.slice(1)]))
  for (const e of cats) aliases.set(flat(singular(e.title.toLowerCase())), e.href.slice(1))
  const lookIds = entries.filter((e) => e.kind === "look").map((e) => e.href.slice("/looks/".length))
  const catParts = new Set(catIds.flatMap((id) => id.split("-")))
  const tokens = tokensOf(segs)

  // A look named in two parts ("party-line") is read first, so its words never pass for a category.
  let look = findLook(tokens, lookIds, catParts)
  const joined = look && look.used.length > 1 ? look : undefined
  const forCat = joined ? tokens.filter((x) => !joined.used.includes(x)) : tokens
  const segsForCat = joined ? segs.map((s, i) => (forCat.some((x) => x.seg === i) ? s : "")) : segs
  // Under /looks/ the address names a look, so a category is only a fallback there.
  const cat = route === "looks" && look ? undefined : findCategory(segsForCat, forCat, catIds, aliases)
  if (cat && !joined) look = findLook(forCat.filter((x) => !cat.used.includes(x)), lookIds, catParts)

  // A segment may name a whole component id, which beats a look in it; the one after the category first.
  const after = cat ? Math.max(...cat.segs) + 1 : -1
  const slugs = cat ? entries.filter((e) => e.kind === "variant" && e.href.startsWith(`/${cat.id}/`)).map((e) => e.href.slice(cat.id.length + 2)) : []
  const order = cat ? [after, ...segs.map((_, i) => i).filter((i) => i !== after && !cat.segs.includes(i))] : []
  const variant = cat ? findVariant(segs, order, slugs) : undefined
  const variantHref = cat && variant ? `/${cat.id}/${variant.id}` : cat && look ? `/${cat.id}/${look.id}` : null

  const picked = [variantHref, cat ? `/${cat.id}` : null, look ? `/looks/${look.id}` : null]
    .map((href) => (href ? byHref.get(href) : undefined))
    .filter((e): e is Entry => !!e)

  // A look that doesn't exist (renamed, removed): every look, side by side, is the honest answer.
  const lostLook = route === "looks" && !look
  if (lostLook) {
    picked.push({
      kind: "look",
      href: "/looks",
      title: "All looks",
      context: "Looks",
      detail: "Every look side by side, each with the parts drawn in it.",
      meta: `${lookIds.length} looks`,
      fields: [],
    })
  }

  // Words the matches above didn't account for are what the remaining results must answer to.
  const usedSegs = new Set([...(cat?.segs ?? []), ...(variant ? [variant.seg] : look?.segs ?? [])])
  const used = new Set([...(cat?.used ?? []), ...(variant ? tokens.filter((x) => x.seg === variant.seg) : look?.used ?? [])])
  const meaningful = (x: Token) => x.t.length > 1 && !NOISE.has(x.t)
  const rest = tokens.filter((x) => meaningful(x) && !used.has(x)).map((x) => singular(x.t))

  // Sure: every name matched exactly, the component exists, and no word in the category's own
  // segment or after it is left unexplained ("/tab-ba" is not quite Tabs).
  const exact = [cat, variant ?? look].every((h) => !h || h.d === 0)
  const exists = !(cat && (variant || look)) || (!!variantHref && byHref.has(variantHref))
  const unexplained = cat ? tokens.filter((x) => meaningful(x) && !used.has(x) && (cat.segs.includes(x.seg) || (x.seg >= after && !usedSegs.has(x.seg)))) : []
  const sure = picked.length > 0 && exact && exists && !lostLook && unexplained.length === 0
  const fixed = [cat?.id, variant?.id ?? look?.id].filter(Boolean).join(" ").replaceAll("-", " ")

  const query = (picked.length ? rest : wordsOf(segs).map(singular)).join(" ")
  const ranked = query ? rank(entries, query) : { results: [], scores: [] }
  const strong = ranked.results
    .map((e, i) => ({ e, score: ranked.scores[i] }))
    .filter(({ e }) => !picked.includes(e) && query.split(" ").some((w) => startsWordIn(e.title.toLowerCase(), w) || startsWordIn(e.href, w)))

  if (!picked.length) {
    // Nothing named outright: a clear winner gets the card, a tie gets a plain list.
    const tie = strong.length > 1 && strong[0].score === strong[1].score
    const list = strong.map((x) => x.e)
    return tie ? { more: list.slice(0, 4), sure: false, fixed } : { best: list[0], more: list.slice(1, 5), sure: false, fixed }
  }
  if (sure) return { best: picked[0], more: [], sure, fixed }
  const inCat = (e: Entry) => !!cat && e.href.startsWith(`/${cat.id}/`)
  const others = strong.map((x) => x.e)
  const all = [...picked, ...others.filter(inCat), ...others.filter((e) => !inCat(e))]
  return { best: all[0], more: all.slice(1, 5), sure, fixed }
}

/**
 * The 404 page. People land here from an old or shared link, a typo, or (for agents) a guessed
 * file path, and what they want is the thing they were after. So it names the address that
 * failed and leads with the closest match in the catalog; with no match, searching is the one
 * action, with the address's words already typed. The heading, the actions and the agent line
 * are the same for every address, so they are in the HTML before any script runs.
 */
export function NotFoundView() {
  const routerPath = usePathname()
  // The address is only known in the browser: the page is built once for every missing path.
  const mounted = useSyncExternalStore(noop, () => true, () => false)
  const pathname = mounted ? (routerPath && routerPath !== "/_not-found" ? routerPath : window.location.pathname) : null
  // /u/<username>: a profile that's private, renamed or never existed.
  const profile = pathname ? /^\/u\/([^/]+)\/?$/.exec(pathname)?.[1] : undefined
  const shownProfile = profile ? decode(profile) : undefined
  const [entries, setEntries] = useState<Entry[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    loadEntries().then(setEntries, () => setFailed(true))
  }, [])

  const { best, more, sure, fixed } = useMemo<Suggestion>(
    // A missing profile isn't a mistyped component: matching its username to parts would only mislead.
    () => (entries && pathname && !profile ? suggest(entries, pathname) : { more: [], sure: false, fixed: "" }),
    [entries, pathname],
  )
  const art = useMatchArt(best ? { href: best.href, sure } : null)
  const parsed = useMemo(() => (pathname ? segmentsOf(pathname) : null), [pathname])
  const query = parsed && !profile ? wordsOf(parsed.segs).join(" ") : ""
  // Search opens with words that find something: the address's own, else the names they were
  // matched to ("gage" → "gauge"), else nothing typed at all.
  const search = useMemo(() => {
    if (!entries || !query) return query
    return rank(entries, query).results.length ? query : fixed
  }, [entries, query, fixed])
  const total = entries?.filter((e) => e.kind === "variant").length ?? 0
  const loading = !entries && !failed
  // Hold the card's place only while a match is still possible. With a match, the line under it
  // is the same height as this one, so only "Other matches" (for unsure matches) moves anything.
  const mayMatch = !profile && (!parsed || query.length > 0 || parsed.route === "looks")

  // An agent's guessed file path under /r/ that resolves to one component gets that file's address.
  const file = parsed?.route === "r" && sure && best?.kind === "variant" ? `/r${best.href}.json` : null

  const label = sure ? "Best match" : "Closest match"
  const announce = best
    ? `${label}: ${best.title}, ${best.context}.`
    : failed
      ? "The catalog didn't load. Browse all components instead."
      : entries
        ? more.length
          ? "No single match. Several components come close."
          : "No close match in the catalog."
        : ""
  const searchText = search ? <>Search for &ldquo;{search}&rdquo;</> : "Search components"
  const browseLabel = total ? `Browse all ${total} components` : "Browse all components"
  const openIt = () => openSearch(search)

  return (
    <section aria-labelledby="not-found-title" {...stylex.props(styles.root)}>
      <title>Page not found | Kaaru</title>
      <ErrorArt variant="missing" pose={art.pose} travel={art.travel} />
      <p {...stylex.props(styles.eyebrow)}>Error 404</p>
      <h1 id="not-found-title" {...stylex.props(styles.title)}>
        This page doesn&apos;t exist
      </h1>
      <p {...stylex.props(styles.subtitle)}>
        {profile ? (
          <>
            There&apos;s no public profile at <code {...stylex.props(styles.path)}>@{shownProfile}</code>. It may be private, or the
            username may have changed.
          </>
        ) : (
          <>
            {pathname ? (
              <>
                Nothing lives at <code {...stylex.props(styles.path)}>{decode(pathname)}</code>.{" "}
              </>
            ) : null}
            The link may be old, or the address may have a typo.
          </>
        )}
      </p>

      <p aria-live="polite" {...stylex.props(styles.hidden)}>
        {announce}
      </p>

      {loading && mayMatch ? <div aria-hidden data-nf-js="" {...stylex.props(styles.reserve)} /> : null}

      {best ? (
        <div {...stylex.props(styles.bestBlock)}>
          <h2 {...stylex.props(styles.label)}>{label}</h2>
          <Link href={best.href} {...art.bind} {...stylex.props(styles.best)}>
            <span {...stylex.props(styles.bestText)}>
              <span {...stylex.props(styles.context)}>
                {best.context}
                {best.meta ? ` · ${best.meta}` : ""}
              </span>
              <span {...stylex.props(styles.bestTitle)}>{best.title}</span>
              <span {...stylex.props(styles.detail)}>{summary(best.detail)}</span>
            </span>
            <HugeiconsIcon icon={ArrowRight01Icon} size={20} strokeWidth={1.6} {...stylex.props(styles.bestArrow)} />
          </Link>
        </div>
      ) : null}

      {more.length ? (
        <div data-hover-group="" data-hover-radius="12" {...stylex.props(styles.moreBlock)}>
          <h2 {...stylex.props(styles.label)}>{best ? "Other matches" : "Close matches"}</h2>
          <ul {...stylex.props(styles.list)}>
            {more.map((e) => (
              <li key={e.href} {...stylex.props(styles.item)}>
                <Link href={e.href} data-hover-item="" {...stylex.props(styles.row)}>
                  <span {...stylex.props(styles.rowTitle)}>{e.title}</span>
                  <span {...stylex.props(styles.rowContext)}>{e.context}</span>
                  <HugeiconsIcon icon={ArrowRight01Icon} size={16} strokeWidth={1.6} {...stylex.props(styles.rowArrow)} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {loading ? (
        // Same height as the line under a match, which is the usual outcome.
        <p data-nf-js="" {...stylex.props(styles.footer)}>
          <button type="button" aria-haspopup="dialog" onClick={openIt} {...stylex.props(styles.link, styles.linkButton)}>
            Search components
          </button>
        </p>
      ) : best || more.length ? (
        // The card (or the short list) is the answer; one way out if it's wrong. Browsing is in the top bar.
        <p {...stylex.props(styles.footer)}>
          {best ? "Not it? " : "None of these? "}
          <button type="button" aria-haspopup="dialog" onClick={openIt} {...stylex.props(styles.link, styles.linkButton)}>
            {searchText}
          </button>
        </p>
      ) : failed ? (
        // The catalog file didn't load, and search needs the same file: browsing is the sure way on.
        <div {...stylex.props(styles.actions)}>
          <Link href="/" {...stylex.props(styles.primary)}>
            Browse all components
          </Link>
          <button type="button" aria-haspopup="dialog" onClick={openIt} {...stylex.props(styles.link, styles.linkButton)}>
            Search components
          </button>
        </div>
      ) : (
        <div {...stylex.props(styles.actions)}>
          <button type="button" aria-haspopup="dialog" onClick={openIt} {...stylex.props(styles.primary)}>
            <HugeiconsIcon icon={Search01Icon} size={16} strokeWidth={1.7} />
            <span {...stylex.props(styles.ellipsis)}>{searchText}</span>
          </button>
          <Link href="/" {...stylex.props(styles.link)}>
            {browseLabel}
          </Link>
        </div>
      )}

      {/* Without scripts nothing above can load: drop the placeholders and leave one way on. */}
      <noscript>
        <style>{"[data-nf-js]{display:none}"}</style>
        <p {...stylex.props(styles.footer)}>
          <a href="/" {...stylex.props(styles.link)}>
            Browse all components
          </a>
        </p>
      </noscript>

      <p {...stylex.props(styles.agents)}>
        For agents: the catalog is listed in{" "}
        <a href="/registry.json" {...stylex.props(styles.link)}>
          registry.json
        </a>{" "}
        and{" "}
        <a href="/llms.txt" {...stylex.props(styles.link)}>
          llms.txt
        </a>
        , each component&apos;s files are at <code {...stylex.props(styles.code)}>/r/{"{category}"}/{"{variant}"}.json</code>, and
        there is an{" "}
        <Link href="/connect" {...stylex.props(styles.link)}>
          MCP server
        </Link>
        .
        {file ? (
          <>
            {" "}
            The file for this address is{" "}
            <a href={file} {...stylex.props(styles.link)}>
              {file}
            </a>
            .
          </>
        ) : null}
      </p>
    </section>
  )
}

const styles = stylex.create({
  root: {
    width: "min(640px, 100%)",
    marginInline: "auto",
    paddingTop: { default: "6vh", [PHONE]: 8 },
  },
  eyebrow: { margin: 0, marginBottom: 16, fontSize: 14, color: "var(--k-muted)", fontVariantNumeric: "tabular-nums" },
  title: {
    margin: 0,
    fontSize: { default: 40, [PHONE]: 30 },
    lineHeight: { default: "48px", [PHONE]: "38px" },
    fontWeight: 500,
    letterSpacing: "-0.02em",
    textWrap: "balance",
  },
  subtitle: {
    margin: 0,
    marginTop: 16,
    fontSize: 16,
    lineHeight: "26px",
    color: "var(--k-muted)",
    textWrap: "pretty",
    overflowWrap: "anywhere",
  },
  path: {
    fontFamily: "var(--font-mono, ui-monospace), monospace",
    fontSize: "0.88em",
    color: "var(--k-text)",
    paddingInline: "0.35em",
    paddingBlock: "0.1em",
    borderRadius: 6,
    backgroundColor: "var(--k-fill)",
    boxDecorationBreak: "clone",
  },
  // Read out by screen readers when the match arrives; the card itself is the visible version.
  hidden: {
    position: "absolute",
    width: 1,
    height: 1,
    margin: -1,
    padding: 0,
    overflow: "hidden",
    clipPath: "inset(50%)",
    whiteSpace: "nowrap",
    borderWidth: 0,
  },
  // Holds the label and card's place while the catalog loads, so the links below don't jump.
  reserve: { marginTop: 32, minHeight: 145 },
  bestBlock: { marginTop: 32 },
  label: { margin: 0, marginBottom: 8, fontSize: 13, lineHeight: "20px", fontWeight: 500, color: "var(--k-muted)" },
  best: {
    display: "flex",
    alignItems: "center",
    gap: 16,
    padding: { default: "20px 20px 20px 24px", [PHONE]: "16px 16px 16px 20px" },
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: { default: "var(--k-line)", ":hover": "var(--k-line-strong)" },
    borderRadius: 20,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    color: "inherit",
    textDecoration: "none",
    transitionProperty: "background-color, border-color",
    transitionDuration: "120ms",
  },
  bestText: { display: "flex", flexDirection: "column", gap: 4, minWidth: 0, flex: 1 },
  context: { fontSize: 13, color: "var(--k-muted)" },
  bestTitle: { fontSize: 20, lineHeight: "28px", fontWeight: 500, letterSpacing: "-0.01em" },
  detail: { fontSize: 14, lineHeight: "20px", color: "var(--k-muted)", textWrap: "pretty" },
  bestArrow: { flexShrink: 0, color: "var(--k-muted)" },
  moreBlock: { marginTop: 32 },
  list: { margin: 0, padding: 0, listStyle: "none" },
  item: { borderTopWidth: 1, borderTopStyle: "solid", borderTopColor: "var(--k-line)" },
  // Padded past the column edge on both sides, so the flying highlight frames the text.
  row: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    minHeight: 48,
    marginInline: -12,
    paddingInline: 12,
    borderRadius: 12,
    color: "inherit",
    textDecoration: "none",
  },
  rowTitle: { fontSize: 15, fontWeight: 500, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  rowContext: { flex: 1, fontSize: 14, color: "var(--k-muted)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  rowArrow: { flexShrink: 0, color: "var(--k-muted)" },
  footer: { margin: 0, marginTop: 28, fontSize: 15, lineHeight: "24px", color: "var(--k-muted)" },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 20,
    rowGap: 12,
    marginTop: 28,
  },
  primary: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    maxWidth: "100%",
    height: 44,
    paddingInline: 20,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: "var(--k-text)",
    color: "var(--k-canvas)",
    font: "inherit",
    fontSize: 15,
    fontWeight: 500,
    textDecoration: "none",
    cursor: "pointer",
  },
  ellipsis: { minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  link: {
    color: "var(--k-text)",
    fontSize: "inherit",
    textDecorationLine: "underline",
    textDecorationColor: { default: "var(--k-line-strong)", ":hover": "currentColor" },
    textUnderlineOffset: 4,
    textDecorationThickness: 1,
    overflowWrap: "anywhere",
  },
  linkButton: {
    display: "inline",
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "var(--k-text)",
    font: "inherit",
    cursor: "pointer",
  },
  agents: {
    margin: 0,
    marginTop: 40,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "var(--k-line)",
    fontSize: 13,
    lineHeight: "20px",
    color: "var(--k-muted)",
    textWrap: "pretty",
  },
  code: { fontFamily: "var(--font-mono, ui-monospace), monospace", fontSize: "0.95em", color: "var(--k-text)" },
})
