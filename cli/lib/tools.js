// Kaaru's search ranking and MCP tools, in plain ESM with no dependencies.
// Shared by the CLI (`kaaru search`, `kaaru mcp`) and the catalog's remote MCP endpoint at /mcp,
// so every way in answers the same way. Each side supplies how to read the registry:
//
//   ctx.loadManifest()        → registry.json
//   ctx.loadItem(id)          → r/<category>/<variant>.json
//   ctx.addComponents(opts)   → writes files (local stdio server only; leave it out for read-only)

export const SITE = "https://kaaru-components-lib.vercel.app"
export const ID_PATTERN = /^[a-z0-9-]+\/[a-z0-9-]+$/

// Same ranking as the catalog's search: every word must match somewhere, titles and word starts
// count most, and when nothing matches every word the closest results come back, marked loose.
export function rank(manifest, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const entries = manifest.categories.flatMap((c) => [
    {
      kind: "category",
      id: c.id,
      title: c.title,
      category: c.title,
      description: c.description,
      count: c.variants.length,
      fields: [
        [c.title.toLowerCase(), 6],
        [c.id, 5],
        [c.group.toLowerCase(), 2],
        [c.description.toLowerCase(), 1],
      ],
    },
    ...c.variants.map((v) => ({
      kind: "variant",
      id: v.id,
      title: v.title,
      category: c.title,
      description: v.description,
      theme: v.tags.theme,
      density: v.tags.density,
      fields: [
        [v.title.toLowerCase(), 6],
        [c.title.toLowerCase(), 5],
        [v.id, 4],
        [[v.tags.theme, v.tags.density, ...(v.tags.style || []), ...(v.fonts || [])].join(" ").toLowerCase(), 3],
        [v.description.toLowerCase(), 1],
        [(v.useWhen || []).join(" ").toLowerCase(), 1],
      ],
    })),
  ])
  const scored = []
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
    if (hits) scored.push({ e, score: score + (e.kind === "category" ? 3 : 0), hits })
  }
  const exact = scored.filter((x) => x.hits === words.length)
  const pool = exact.length ? exact : scored
  pool.sort((a, b) => b.hits - a.hits || b.score - a.score || a.e.title.localeCompare(b.e.title))
  return { results: pool.map((x) => x.e), loose: !exact.length && pool.length > 0 }
}

// A look ("family") is a set of variants across categories that share one style. The registry may
// name it per variant; older registries don't, so fall back to the slug before the first "-".
export function familyOf(variant) {
  return variant.family || variant.id.split("/")[1].split("-")[0]
}

const titleCase = (s) => s.replace(/(^|-)([a-z])/g, (_, sep, ch) => (sep ? " " : "") + ch.toUpperCase())

export function families(manifest) {
  const declared = new Map()
  for (const f of manifest.families || []) {
    const id = typeof f === "string" ? f : f.id || f.slug || f.name
    if (id) declared.set(id, typeof f === "string" ? {} : f)
  }
  const byId = new Map()
  for (const c of manifest.categories) {
    for (const v of c.variants) {
      const id = familyOf(v)
      let f = byId.get(id)
      if (!f) {
        const d = declared.get(id) || {}
        f = { id, title: d.title || d.name || titleCase(id), description: d.description || "", count: 0, themes: {}, densities: {}, categories: new Set(), fonts: new Set() }
        byId.set(id, f)
      }
      f.count++
      f.themes[v.tags.theme] = (f.themes[v.tags.theme] || 0) + 1
      f.densities[v.tags.density] = (f.densities[v.tags.density] || 0) + 1
      f.categories.add(c.id)
      for (const font of v.fonts || []) f.fonts.add(font)
    }
  }
  return [...byId.values()].sort((a, b) => b.count - a.count || a.id.localeCompare(b.id))
}

export function findVariant(manifest, id) {
  const clean = String(id || "").trim().toLowerCase()
  const c = manifest.categories.find((x) => x.id === clean.split("/")[0])
  const v = c?.variants.find((x) => x.id === clean)
  if (v) return { category: c, variant: v }
  const near = rank(manifest, clean.replace(/[/-]/g, " ")).results.filter((e) => e.kind === "variant").slice(0, 5)
  const hint = near.length ? ` Closest: ${near.map((e) => e.id).join(", ")}.` : ""
  throw new Error(`No variant "${id}". Ids look like category/variant, e.g. gauge/hookflash.${hint} Use search_components to find one.`)
}

// The command a project uses to install packages, from its lockfile. `exists` is injected so this
// file stays free of Node imports for the catalog's bundle.
export function packageManager(exists) {
  if (!exists) return "npm install"
  if (exists("pnpm-lock.yaml")) return "pnpm add"
  if (exists("yarn.lock")) return "yarn add"
  if (exists("bun.lock") || exists("bun.lockb")) return "bun add"
  return "npm install"
}

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
const counts = (o) =>
  Object.entries(o)
    .sort((a, b) => b[1] - a[1])
    .map(([k, n]) => `${n} ${k}`)
    .join(", ")
const lookLine = (v) => [v.tags.theme, v.tags.density, ...(v.tags.style || [])].join(", ")

// ---- tool definitions

const THEME = { type: "string", enum: ["light", "dark"], description: "Only variants made for a light or a dark interface." }
const DENSITY = { type: "string", enum: ["compact", "comfortable", "roomy"], description: "Only variants with this spacing." }

/** @returns {{ name: string, title: string, description: string, inputSchema: object, annotations: object, run: (args: any) => Promise<string> }[]} */
export function kaaruTools(ctx) {
  const tools = [
    {
      name: "list_categories",
      title: "List component categories",
      description:
        "Start here. Lists every Kaaru component category (sidebar, top bar, KPI tile, table, gauge, heatmap…) with its group, what it is for and how many styled variants it has. Every variant in a category takes the same props, so you pick a category for the job and then a variant for the look.",
      inputSchema: {
        type: "object",
        properties: { group: { type: "string", description: "Only one group, e.g. Layout, Data or Charts." } },
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
      async run({ group } = {}) {
        const m = await ctx.loadManifest()
        const cats = m.categories.filter((c) => !group || c.group.toLowerCase() === String(group).toLowerCase())
        if (!cats.length) return `No group "${group}". Groups: ${[...new Set(m.categories.map((c) => c.group))].join(", ")}.`
        const lines = [`Kaaru ${m.version}: ${plural(m.variantCount, "variant")} in ${plural(m.categoryCount, "category", "categories")}. Every variant in a category takes the same props.`]
        let last = ""
        for (const c of cats) {
          if (c.group !== last) lines.push("", `## ${(last = c.group)}`)
          lines.push(`${c.id} · ${c.title} · ${plural(c.variants.length, "variant")} · ${c.description}`)
        }
        lines.push("", "Next: search_components with category=<id> (and a theme) to see its variants, or list_looks to pick one look for the whole page.")
        return lines.join("\n")
      },
    },
    {
      name: "list_looks",
      title: "List looks (families)",
      description:
        "Lists Kaaru's looks: families of variants that share one style across many categories (sidebar, KPI, table and charts all in the same look). Shows each look's variant count, light/dark split, density and typeface. Use it to keep one look per project, then pass family=<id> to search_components.",
      inputSchema: { type: "object", properties: { theme: THEME }, additionalProperties: false },
      annotations: { readOnlyHint: true, openWorldHint: false },
      async run({ theme } = {}) {
        const m = await ctx.loadManifest()
        const list = families(m).filter((f) => !theme || f.themes[theme])
        if (!list.length) return `No looks with ${theme} variants.`
        const lines = [`${plural(list.length, "look")}${theme ? ` with ${theme} variants` : ""}. A look shares one style across categories; keep to one per project.`, ""]
        for (const f of list) {
          const fonts = [...f.fonts].join(", ")
          lines.push(
            `${f.id} · ${f.title} · ${plural(f.count, "variant")} in ${plural(f.categories.size, "category", "categories")} · ${counts(f.themes)} · ${counts(f.densities)}${fonts ? ` · ${fonts}` : ""}`,
          )
          if (f.description) lines.push(`  ${f.description}`)
        }
        lines.push("", "Next: search_components with family=<id> to see every variant in a look.")
        return lines.join("\n")
      },
    },
    {
      name: "search_components",
      title: "Search components",
      description:
        "Finds Kaaru categories and variants by words: a part (gauge, sidebar, table), a look (dark, compact, glass), a project or family name, a typeface or a use (\"live calls\", \"billing\"). Ranked like the catalog's search: every word must match, titles count most; when nothing matches every word it returns the closest results, marked loose. Narrow with theme, density, category or family (filters return variants only). Query may be empty when a filter is set.",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: 'Words to match, e.g. "dark gauge" or "compact table".' },
          theme: THEME,
          density: DENSITY,
          category: { type: "string", description: "Only this category id, e.g. gauge or sidebar (see list_categories)." },
          family: { type: "string", description: "Only this look, e.g. hookflash or graphite (see list_looks)." },
          limit: { type: "integer", minimum: 1, maximum: 100, description: "How many results to return (default 20)." },
        },
        required: ["query"],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
      async run({ query = "", theme, density, category, family, limit } = {}) {
        const m = await ctx.loadManifest()
        const max = Math.min(100, Math.max(1, Number(limit) || 20))
        const filtered = Boolean(theme || density || category || family)
        const variantById = new Map(m.categories.flatMap((c) => c.variants.map((v) => [v.id, v])))
        const keep = (e) => {
          if (!filtered) return true
          if (e.kind !== "variant") return false
          const v = variantById.get(e.id)
          return (
            (!theme || v.tags.theme === theme) &&
            (!density || v.tags.density === density) &&
            (!category || e.id.split("/")[0] === String(category).toLowerCase()) &&
            (!family || familyOf(v) === String(family).toLowerCase())
          )
        }
        const q = String(query).trim()
        if (!q && !filtered) return "Give a query (e.g. \"dark gauge\") or a filter (theme, density, category, family)."
        let results
        let loose = false
        if (q) {
          const ranked = rank(m, q)
          results = ranked.results.filter(keep)
          loose = ranked.loose
        } else {
          results = m.categories.flatMap((c) => c.variants.map((v) => ({ kind: "variant", id: v.id, title: v.title, category: c.title, description: v.description, theme: v.tags.theme, density: v.tags.density }))).filter(keep)
        }
        const filters = [theme, density, category && `category ${category}`, family && `family ${family}`].filter(Boolean).join(", ")
        const label = [q && `"${q}"`, filters].filter(Boolean).join(" · ")
        if (!results.length) return `No components match ${label}. Try a category like "gauge", a look like "dark", or list_looks for family names.`
        const shown = results.slice(0, max)
        const head = loose ? `No exact match for ${label}. Closest results:` : `${plural(results.length, "result")} for ${label}`
        const lines = [`${head}${results.length > shown.length ? ` (showing ${shown.length}; raise limit for more)` : ""}`, ""]
        for (const e of shown) {
          if (e.kind === "category") {
            lines.push(`${e.id} · category · ${e.title}, ${plural(e.count, "variant")} · ${e.description}`)
          } else {
            const v = variantById.get(e.id)
            lines.push(`${e.id} · ${e.theme}, ${e.density} · look ${familyOf(v)} · ${e.description}`)
          }
        }
        if (shown.some((e) => e.kind === "variant")) lines.push("", "Next: get_component <id> for use/avoid notes and props, get_component_code <id> for the files.")
        return lines.join("\n")
      },
    },
    {
      name: "get_component",
      title: "Get a component's details",
      description:
        "Everything needed to decide on one variant: its description, look (family, theme, density, style), when to use and avoid it, typeface, dependencies, the category's shared props type (what your data must look like) and the add command. Also lists the same look's variants in other categories.",
      inputSchema: {
        type: "object",
        properties: { id: { type: "string", description: "Variant id as category/variant, e.g. gauge/hookflash." } },
        required: ["id"],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
      async run({ id }) {
        const m = await ctx.loadManifest()
        const { category: c, variant: v } = findVariant(m, id)
        const fam = familyOf(v)
        const siblings = m.categories.flatMap((x) => x.variants).filter((x) => x.id !== v.id && familyOf(x) === fam).map((x) => x.id)
        const lines = [
          `${v.id}: ${v.title} (${c.title})`,
          v.description,
          "",
          `Look:        family ${fam} · ${lookLine(v)}`,
          ...(v.fonts?.length ? [`Typeface:    ${v.fonts.join(", ")} (load it in your app; the component inherits the font)`] : []),
          `Use when:    ${(v.useWhen || []).join("; ") || "n/a"}`,
          `Avoid when:  ${(v.avoidWhen || []).join("; ") || "n/a"}`,
          `Depends on:  ${(v.dependencies || []).join(" ") || "nothing extra"}`,
          ...(v.source ? [`Source:      ${v.source}`] : []),
          `Add:         ${v.add || `npx kaaru add ${v.id}`}`,
          `Preview:     ${(m.homepage || SITE).replace(/\/$/, "")}/${c.id}`,
          "",
          `Other looks in ${c.title}: ${c.variants.length - 1}. Same look in other categories (${siblings.length}): ${siblings.join(", ") || "none"}`,
          "",
          `Props (every ${c.id} variant takes these; import them from ./_contract):`,
          "```ts",
          c.props,
          "```",
        ]
        return lines.join("\n")
      },
    },
    {
      name: "get_component_code",
      title: "Get a component's code",
      description:
        "Returns the source files of one variant, ready to paste without the CLI: the category's shared props file (_contract.ts) and the component (.tsx), each with its one-line Apache-2.0 header (keep it), plus the packages to install. Files go under components/kaaru/ at the paths shown.",
      inputSchema: {
        type: "object",
        properties: { id: { type: "string", description: "Variant id as category/variant, e.g. gauge/hookflash." } },
        required: ["id"],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true, openWorldHint: false },
      async run({ id }) {
        const m = await ctx.loadManifest()
        const { variant: v } = findVariant(m, id)
        const item = await ctx.loadItem(v.id)
        const deps = item.dependencies || []
        const lines = [
          `${item.id}: ${item.title}. License ${item.license || m.license || "Apache-2.0"}; keep the header line in each file.`,
          `Save each file under components/kaaru/ at the path shown. The component imports its props from ./_contract.`,
          ...(deps.length ? [`Install: npm install ${deps.join(" ")} (or pnpm add / yarn add / bun add)`] : []),
          "StyleX needs its compiler set up in the app (Babel + PostCSS plugin).",
        ]
        for (const f of item.files) {
          lines.push("", `### components/kaaru/${f.path}`, "```" + (f.path.endsWith(".tsx") ? "tsx" : "ts"), f.content.replace(/\n$/, ""), "```")
        }
        return lines.join("\n")
      },
    },
  ]

  if (ctx.addComponents) {
    tools.push({
      name: "add_components",
      title: "Add components to the project",
      description:
        "Writes one or more variants into the user's project, like `npx kaaru add`: each component and its category's _contract.ts go into <dir>/<category>/ (default components/kaaru, relative to the project the server runs in). Existing files are skipped unless force is true. Returns what was written and the command to install dependencies (run it yourself).",
      inputSchema: {
        type: "object",
        properties: {
          ids: { type: "array", items: { type: "string" }, minItems: 1, description: "Variant ids as category/variant, e.g. [\"sidebar/hookflash\", \"kpi/hookflash\"]." },
          dir: { type: "string", description: "Folder to write into, relative to the project root or absolute (default components/kaaru)." },
          force: { type: "boolean", description: "Overwrite files that already exist (default false)." },
        },
        required: ["ids"],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      async run({ ids, dir, force } = {}) {
        const m = await ctx.loadManifest()
        const clean = (ids || []).map((id) => findVariant(m, id).variant.id)
        const r = await ctx.addComponents({ ids: clean, dir, force: Boolean(force) })
        const lines = [`Added ${clean.join(", ")} into ${r.dir}`, ""]
        for (const f of r.written) lines.push(`write  ${f}`)
        for (const f of r.unchanged) lines.push(`same   ${f}`)
        for (const f of r.skipped) lines.push(`skip   ${f} (exists; pass force: true to overwrite)`)
        if (r.install) lines.push("", `Install dependencies: ${r.install}`)
        lines.push("StyleX needs its compiler set up in the app (Babel + PostCSS plugin).")
        return lines.join("\n")
      },
    })
  }
  return tools
}

export const INSTRUCTIONS =
  "Kaaru is a component library for AI agents: React + StyleX parts (sidebars, top bars, KPI tiles, tables, charts…) where each category has many styled variants that all take the same props. " +
  "To build a page: list_categories (or list_looks to pick one look for the whole page), search_components to find variants by look or use, get_component to check use/avoid notes and the props type, " +
  "then get_component_code to paste the files" +
  " (or add_components when available, which writes them into the project). Keep to one look per project: pick variants from the same family, or whose theme and density agree."
