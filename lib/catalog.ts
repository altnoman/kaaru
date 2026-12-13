import { categories, examples, families, variants, type Category, type Family, type Variant } from "./registry.generated"

export { categories, examples, families, variants }
export type { Category, Family, Variant }

export const groups = [...new Set(categories.map((c) => c.group))]

export const getCategory = (id: string) => categories.find((c) => c.id === id)
export const getVariant = (id: string) => variants.find((v) => v.id === id)
export const getFamily = (id: string) => families.find((f) => f.id === id)
export const variantsOf = (categoryId: string) => variants.filter((v) => v.category === categoryId)
export const variantsOfFamily = (familyId: string) => variants.filter((v) => v.family === familyId)

/** Categories whose variants fill the whole preview frame edge to edge. */
export const fullBleed = new Set(["sidebar"])

export const addCommand = (id: string) => `npx kaaru add ${id}`

/** Remote and local ways for an agent to reach Kaaru over MCP. */
export const MCP_URL = "https://kaaru-components-lib.vercel.app/mcp"

// The parts that say most about a look at a glance, in the order a mini preview shows them.
const SHOWCASE = ["kpi", "chart-bar", "chart-line", "table", "list", "card", "stat-row", "chart-area", "gauge", "meter"]

/** A few variants that show off a look, for its card on /looks. */
export function showcaseOf(familyId: string, count = 4) {
  const list = variantsOfFamily(familyId)
  const picked = SHOWCASE.map((c) => list.find((v) => v.category === c)).filter((v): v is Variant => Boolean(v))
  for (const v of list) if (!picked.includes(v) && !fullBleed.has(v.category)) picked.push(v)
  return picked.slice(0, count)
}

/** Category names that read in a sentence: "Line charts" → "line charts". */
export const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

export function agentBrief(v: Variant, c: Category) {
  return [
    `Kaaru component ${v.id} (${c.title}: ${v.title})`,
    v.description,
    "",
    `Look: ${v.familyTitle} (browse every part in it: /looks/${v.family})`,
    `Tags: ${v.tags.theme}, ${v.tags.density}${v.tags.style?.length ? ", " + v.tags.style.join(", ") : ""}`,
    ...(v.fonts?.length ? [`Typeface: ${v.fonts.join(", ")} (load it in the app; the component inherits the font)`] : []),
    `Use when: ${v.useWhen.join("; ")}`,
    `Avoid when: ${v.avoidWhen.join("; ")}`,
    "",
    `Add it: ${addCommand(v.id)}`,
    `Dependencies: ${v.dependencies.join(" ")}`,
    "",
    `Props (shared by every ${c.id} variant, in components/kaaru/${c.id}/_contract.ts):`,
    c.props,
  ].join("\n")
}
