// Reads registry/ and writes everything agents and the catalog consume:
//   lib/registry.generated.ts   catalog data + example imports
//   public/registry.json        the manifest
//   public/r/<id>.json          files for `npx kaaru add <id>`
//   public/llms.txt             one page an agent can read to use Kaaru
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const reg = join(root, "registry")
const categoryList = JSON.parse(readFileSync(join(reg, "categories.json"), "utf8"))

// Every file served for `npx kaaru add` keeps its attribution in the user's project.
const LICENSE = "Apache-2.0"
const SITE = "https://kaaru-components-lib.vercel.app"
// The library is versioned by the day it was built (YYYY.MM.DD, UTC). Components ship on every
// deploy, so the date says when the catalog last changed. The CLI has its own semver.
const LIBRARY_VERSION = new Date().toISOString().slice(0, 10).replaceAll("-", ".")
const header = (id) => `// ${id} from Kaaru (${SITE}). Apache-2.0, Copyright 2026 Rakibul Islam.\n`

const read = (...p) => readFileSync(join(reg, ...p), "utf8")
const isDir = (p) => existsSync(p) && readdirSync(p, { withFileTypes: true }) && true

// The contract's exported types, without the sample data, for docs and agents.
const propsOf = (contract) =>
  contract
    .split(/\n(?=export |\/\*\*)/)
    .filter((block) => /^(\/\*\*[\s\S]*?\*\/\s*)?export type /.test(block.trim()))
    .join("\n")
    .trim()

const titleCase = (s) => s.split(/[-_]/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ")

const categories = []

// Accent colors for search by color: the saturated colors a component's source draws with,
// most used first, one per hue (grays, near-black and near-white are left out).
function hsl(hex) {
  const n = parseInt(hex, 16)
  const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min
  if (!d) return { h: 0, s: 0, l }
  const s = d / (1 - Math.abs(2 * l - 1))
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return { h: (h * 60 + 360) % 360, s, l }
}
function accentsOf(src) {
  const counts = new Map()
  const add = (hex) => counts.set(hex, (counts.get(hex) ?? 0) + 1)
  for (const m of src.matchAll(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi)) {
    const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1]
    add(h.toLowerCase())
  }
  for (const m of src.matchAll(/rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/gi)) {
    add(m.slice(1, 4).map((x) => Math.min(255, Number(x)).toString(16).padStart(2, "0")).join(""))
  }
  const picked = []
  for (const [hex] of [...counts].sort((a, b) => b[1] - a[1])) {
    const c = hsl(hex)
    if (c.s < 0.35 || c.l < 0.16 || c.l > 0.88) continue
    if (picked.some((p) => Math.min(Math.abs(p.h - c.h), 360 - Math.abs(p.h - c.h)) < 18)) continue
    picked.push({ hex: `#${hex}`, h: c.h })
    if (picked.length === 3) break
  }
  return picked.map((p) => p.hex)
}

const variants = []

for (const cat of categoryList) {
  const dir = join(reg, cat.id)
  if (!existsSync(join(dir, "_contract.ts"))) continue
  const contract = read(cat.id, "_contract.ts")
  const ids = readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(dir, d.name, "meta.json")) && existsSync(join(dir, d.name, "component.tsx")))
    .map((d) => d.name)
    .sort()
  // A category shows up once it has at least one variant.
  if (!ids.length) continue

  for (const slug of ids) {
    const meta = JSON.parse(read(cat.id, slug, "meta.json"))
    const component = read(cat.id, slug, "component.tsx")
    // A look family is the slug before the first "-": graphite-rows belongs to graphite.
    const family = slug.split("-")[0]
    variants.push({
      id: `${cat.id}/${slug}`,
      category: cat.id,
      slug,
      family,
      familyTitle: titleCase(family),
      ...meta,
      hasExample: existsSync(join(dir, slug, "example.tsx")),
      accents: accentsOf(component),
      component,
    })
  }
  categories.push({ ...cat, props: propsOf(contract), contract, variants: ids.map((s) => `${cat.id}/${s}`) })
}

// ---- look families: every variant that shares a slug prefix, biggest first
const families = [...new Set(variants.map((v) => v.family))]
  .map((id) => {
    const list = variants.filter((v) => v.family === id)
    return {
      id,
      title: list[0].familyTitle,
      count: list.length,
      themes: [...new Set(list.map((v) => v.tags.theme))].sort(),
      densities: [...new Set(list.map((v) => v.tags.density))].sort(),
      categories: [...new Set(list.map((v) => v.category))],
    }
  })
  .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title))

// ---- public/r/<category>/<variant>.json
rmSync(join(root, "public", "r"), { recursive: true, force: true })
for (const v of variants) {
  const cat = categories.find((c) => c.id === v.category)
  const out = join(root, "public", "r", v.category, `${v.slug}.json`)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(
    out,
    JSON.stringify(
      {
        id: v.id,
        title: v.title,
        license: LICENSE,
        dependencies: v.dependencies ?? [],
        files: [
          { path: `${v.category}/_contract.ts`, content: header(`${v.category} props`) + cat.contract },
          {
            path: `${v.category}/${v.slug}.tsx`,
            content: header(v.id) + v.component.replaceAll('from "../_contract"', 'from "./_contract"'),
          },
        ],
      },
      null,
      2,
    ) + "\n",
  )
}

// ---- public/registry.json
const manifestVariant = ({ component, hasExample, category, slug, ...v }) => ({ ...v, add: `npx kaaru add ${v.id}` })
const manifestFamily = ({ id, title, count, themes }) => ({ id, title, count, themes })
const manifest = {
  name: "kaaru",
  version: LIBRARY_VERSION,
  variantCount: variants.length,
  categoryCount: categories.length,
  familyCount: families.length,
  license: LICENSE,
  homepage: SITE,
  description: "Components for AI agents: many styled variants per component, one set of props per category.",
  add: "npx kaaru add <category>/<variant>",
  families: families.map(manifestFamily),
  categories: categories.map((c) => ({
    id: c.id,
    title: c.title,
    group: c.group,
    description: c.description,
    props: c.props,
    variants: variants.filter((v) => v.category === c.id).map(manifestVariant),
  })),
}
writeFileSync(join(root, "public", "registry.json"), JSON.stringify(manifest, null, 2) + "\n")

// ---- public/llms.txt
const llms = [
  "# Kaaru",
  "",
  "> Components for AI agents. Each category (sidebar, table, line chart…) has many variants in different styles that all take the same props, so you pick the look that fits the brief and swap it later without touching the data.",
  "",
  "## How to use",
  "",
  "1. Pick a category below and read its props.",
  "2. Pick the variant whose tags and \"use when\" fit the project (light or dark, density, style). `npx kaaru search <words> --json` finds candidates by name, project or look.",
  "3. Run `npx kaaru add <category>/<variant>`. It copies the component and its contract into `components/kaaru/<category>/`.",
  "4. Install the listed dependencies. Variants are React + StyleX; icons come from Hugeicons.",
  "5. Keep to one look per project: pick variants whose tags agree.",
  "",
  "Machine-readable manifest: /registry.json. Files for one variant: /r/<category>/<variant>.json.",
  "",
  "MCP: connect `https://kaaru-components-lib.vercel.app/mcp` (remote, HTTP) or run `npx -y kaaru mcp` (local, stdio). Setup for each agent, editor and app: https://kaaru-components-lib.vercel.app/connect",
  "",
  `Library version ${LIBRARY_VERSION}: ${variants.length} variants in ${categories.length} categories. The version is the build date; check it to see if the catalog changed.`,
  "",
  "License: Apache-2.0 (Copyright 2026 Rakibul Islam). Copied files carry a one-line license header; keep it.",
  "",
  "## Rules every variant follows",
  "",
  "- Flat surfaces: no shadows or glows. Floating pieces use a 1px line.",
  "- Every card has a heading and a subtitle.",
  "- Icons from Hugeicons only. People shown with photos, never initials.",
  "- Works at every width from 375 to 1440.",
  "",
  "## Looks",
  "",
  "A look is a family of variants drawn in one style, named by the slug before the first \"-\" (`graphite-rows` belongs to `graphite`). Build a page from one look so every part agrees. Browse one at /looks/<look>.",
  "",
  ...families.map(
    (f) => `- \`${f.id}\` ${f.title}: ${f.count} ${f.count === 1 ? "variant" : "variants"}, ${f.themes.join(" and ")}, ${f.categories.length} ${f.categories.length === 1 ? "category" : "categories"}`,
  ),
  "",
  ...categories.flatMap((c) => [
    `## ${c.title} (\`${c.id}\`)`,
    "",
    c.description,
    "",
    "```ts",
    c.props,
    "```",
    "",
    ...variants
      .filter((v) => v.category === c.id)
      .flatMap((v) => [
        `### ${v.id} — ${v.title}`,
        "",
        v.description,
        "",
        `- Look: ${v.familyTitle} (\`${v.family}\`)`,
        `- Tags: ${v.tags.theme}, ${v.tags.density}, ${(v.tags.style ?? []).join(", ")}`,
        ...(v.fonts?.length ? [`- Typeface: ${v.fonts.join(", ")} (load it in your app; the component inherits the font)`] : []),
        `- Use when: ${(v.useWhen ?? []).join("; ")}`,
        `- Avoid when: ${(v.avoidWhen ?? []).join("; ")}`,
        `- Add: \`npx kaaru add ${v.id}\``,
        "",
      ]),
  ]),
].join("\n")
writeFileSync(join(root, "public", "llms.txt"), llms)

// ---- lib/registry.generated.ts
const ident = (id) => "Ex_" + id.replace(/[^a-zA-Z0-9]/g, "_")
const withExample = variants.filter((v) => v.hasExample)
const ts = `// Generated by scripts/build-registry.mjs. Do not edit.
import type { ComponentType } from "react"

${withExample.map((v) => `import ${ident(v.id)} from "@/registry/${v.id}/example"`).join("\n")}

export type VariantTags = { theme: "light" | "dark"; density: string; style?: string[] }

export type Variant = {
  id: string
  category: string
  slug: string
  /** Look family: the slug before the first "-". */
  family: string
  familyTitle: string
  title: string
  description: string
  useWhen: string[]
  avoidWhen: string[]
  tags: VariantTags
  dependencies: string[]
  preview: { width: number; height: number }
  source: string
  fonts?: string[]
  /** Up to three saturated colors from the component's source, most used first. */
  accents: string[]
}

export type Category = {
  id: string
  title: string
  group: string
  description: string
  props: string
  variants: string[]
}

export type Family = {
  id: string
  title: string
  count: number
  themes: string[]
  densities: string[]
  categories: string[]
}

export const families: Family[] = ${JSON.stringify(families, null, 2)}

export const categories: Category[] = ${JSON.stringify(
  categories.map(({ contract, ...c }) => c),
  null,
  2,
)}

export const variants: Variant[] = ${JSON.stringify(
  variants.map(({ component, hasExample, ...v }) => v),
  null,
  2,
)}

export const examples: Record<string, ComponentType> = {
${withExample.map((v) => `  ${JSON.stringify(v.id)}: ${ident(v.id)},`).join("\n")}
}
`
writeFileSync(join(root, "lib", "registry.generated.ts"), ts)

console.log(`registry ${LIBRARY_VERSION}: ${categories.length} categories, ${families.length} looks, ${variants.length} variants`)
