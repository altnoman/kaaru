// Copies variants into a project. Used by `kaaru add` and the stdio MCP server's add_components.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { ID_PATTERN, packageManager } from "./tools.js"

/**
 * @param {{ ids: string[], dir?: string, force?: boolean, cwd?: string, loadItem: (id: string) => Promise<any> }} opts
 * @returns {Promise<{ dir: string, written: string[], unchanged: string[], skipped: string[], dependencies: string[], install: string }>}
 */
export async function addComponents({ ids, dir, force = false, cwd = process.cwd(), loadItem }) {
  if (!ids?.length) throw new Error("Name at least one variant, e.g. sidebar/hookflash")
  const outDir = resolve(cwd, dir || "components/kaaru")
  const written = []
  const unchanged = []
  const skipped = []
  const deps = new Set()
  for (const id of ids) {
    if (!ID_PATTERN.test(id)) throw new Error(`"${id}" should look like category/variant`)
    const item = await loadItem(id)
    for (const f of item.files) {
      const target = join(outDir, f.path)
      if (relative(outDir, target).startsWith("..")) throw new Error(`Refusing to write outside ${outDir}: ${f.path}`)
      const shown = relative(cwd, target) || target
      if (existsSync(target) && !force) {
        // Variants in one category share the contract; an identical copy is not a conflict.
        if (readFileSync(target, "utf8") !== f.content) skipped.push(shown)
        else if (!written.includes(shown) && !unchanged.includes(shown)) unchanged.push(shown)
        continue
      }
      mkdirSync(dirname(target), { recursive: true })
      writeFileSync(target, f.content)
      if (!written.includes(shown)) written.push(shown)
    }
    for (const d of item.dependencies || []) deps.add(d)
  }
  const dependencies = [...deps]
  const install = dependencies.length ? `${packageManager((name) => existsSync(join(cwd, name)))} ${dependencies.join(" ")}` : ""
  return { dir: relative(cwd, outDir) || ".", written, unchanged, skipped, dependencies, install }
}
