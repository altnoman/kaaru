#!/usr/bin/env node
// Kaaru CLI. Copies components from the registry into your project.
//
//   npx kaaru list [category]
//   npx kaaru search <words…> [--limit 20] [--json]
//   npx kaaru info <category>/<variant>
//   npx kaaru add <category>/<variant> [more…] [--dir components/kaaru] [--force]
//   npx kaaru mcp                         (MCP server on stdio, for agents)
//
// The registry defaults to the hosted catalog. Point it elsewhere with
// --registry <url-or-folder> or KAARU_REGISTRY (a local folder works too).
import { existsSync, readFileSync } from "node:fs"
import { isAbsolute, join, resolve } from "node:path"
import { addComponents } from "../lib/add.js"
import { rank } from "../lib/tools.js"

const DEFAULT_REGISTRY = "https://kaaru-components-lib.vercel.app"

const argv = process.argv.slice(2)
const flags = {}
const args = []
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]
  if (a === "--force") flags.force = true
  else if (a === "--json") flags.json = true
  else if (a === "--dir" || a === "--registry" || a === "--limit") flags[a.slice(2)] = argv[++i]
  else if (a === "-h" || a === "--help") flags.help = true
  else args.push(a)
}
const [command, ...rest] = args
const registry = flags.registry || process.env.KAARU_REGISTRY || DEFAULT_REGISTRY

async function load(path) {
  if (/^https?:\/\//.test(registry)) {
    const res = await fetch(`${registry.replace(/\/$/, "")}/${path}`)
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${path}`)
    return res.json()
  }
  const base = isAbsolute(registry) ? registry : resolve(process.cwd(), registry)
  const file = join(base, path)
  if (!existsSync(file)) throw new Error(`Not found: ${file}`)
  return JSON.parse(readFileSync(file, "utf8"))
}

async function list(category) {
  const manifest = await load("registry.json")
  for (const c of manifest.categories) {
    if (category && c.id !== category) continue
    console.log(`\n${c.title} (${c.id})  ${c.description}`)
    for (const v of c.variants) console.log(`  ${v.id.padEnd(26)} ${v.tags.theme}, ${v.tags.density}  ${v.description}`)
  }
}

async function search(words) {
  const query = words.join(" ").trim()
  if (!query) throw new Error('Give some words to search for, e.g. npx kaaru search dark gauge')
  const limit = Math.max(1, Number(flags.limit) || 20)
  const manifest = await load("registry.json")
  const { results, loose } = rank(manifest, query)
  const shown = results.slice(0, limit)
  if (flags.json) {
    const out = shown.map(({ fields, ...e }) => (e.kind === "variant" ? { ...e, add: `npx kaaru add ${e.id}` } : e))
    console.log(JSON.stringify({ query, loose, total: results.length, results: out }, null, 2))
    return
  }
  if (!results.length) {
    console.log(`No components match "${query}". Try a category like "gauge", a look like "dark", or a project name.`)
    return
  }
  const head = loose ? `No exact match for "${query}". Closest results:` : `${results.length} ${results.length === 1 ? "result" : "results"} for "${query}"`
  console.log(`${head}${results.length > shown.length ? ` (showing ${shown.length}; use --limit)` : ""}\n`)
  for (const e of shown) {
    if (e.kind === "category") {
      console.log(`  ${e.id.padEnd(30)} ${e.title}, ${e.count} ${e.count === 1 ? "variant" : "variants"}. Run: npx kaaru list ${e.id}`)
    } else {
      console.log(`  ${e.id.padEnd(30)} ${`${e.theme}, ${e.density}`.padEnd(20)} ${e.description}`)
    }
  }
  if (shown.some((e) => e.kind === "variant")) console.log(`\nAdd one: npx kaaru add <id>   Details: npx kaaru info <id>`)
}

async function info(id) {
  const manifest = await load("registry.json")
  const [cat] = id.split("/")
  const c = manifest.categories.find((x) => x.id === cat)
  const v = c?.variants.find((x) => x.id === id)
  if (!v) throw new Error(`No variant "${id}". Run "npx kaaru list" to see them.`)
  console.log(`${v.id}: ${v.title}\n${v.description}\n`)
  console.log(`Tags:       ${v.tags.theme}, ${v.tags.density}, ${(v.tags.style || []).join(", ")}`)
  console.log(`Use when:   ${v.useWhen.join("; ")}`)
  console.log(`Avoid when: ${v.avoidWhen.join("; ")}`)
  console.log(`\nProps:\n${c.props}`)
}

async function add(ids) {
  if (!ids.length) throw new Error("Name at least one variant, e.g. npx kaaru add sidebar/hookflash")
  const r = await addComponents({ ids, dir: flags.dir, force: flags.force, loadItem: (id) => load(`r/${id}.json`) })
  for (const f of r.written) console.log(`write  ${f}`)
  for (const f of r.unchanged) if (!f.endsWith("_contract.ts")) console.log(`skip   ${f} (exists; use --force to overwrite)`)
  for (const f of r.skipped) console.log(`skip   ${f} (exists; use --force to overwrite)`)
  if (r.install) console.log(`\nInstall dependencies:\n  ${r.install}`)
  console.log("\nStyleX needs its compiler set up in the app (Babel + PostCSS plugin).")
}

// Runs an MCP server on stdio with the same tools as the catalog's /mcp endpoint, plus
// add_components, which writes into the project the server was started in.
async function mcp() {
  const [{ serveStdio }, { createKaaruServer }] = await Promise.all([
    import("@modelcontextprotocol/server/stdio"),
    import("../lib/server.js"),
  ])
  const { version } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"))
  // Keep the manifest for a minute so a burst of tool calls reads it once.
  let manifest
  let loadedAt = 0
  const ctx = {
    loadManifest: async () => {
      if (!manifest || Date.now() - loadedAt > 60_000) {
        manifest = await load("registry.json")
        loadedAt = Date.now()
      }
      return manifest
    },
    loadItem: (id) => load(`r/${id}.json`),
    // --dir sets the default folder for add_components; the tool's own dir argument wins.
    addComponents: (opts) => addComponents({ ...opts, dir: opts.dir || flags.dir, loadItem: (id) => load(`r/${id}.json`) }),
  }
  serveStdio(() => createKaaruServer(ctx, { version }), { onerror: (err) => console.error(`kaaru mcp: ${err.message}`) })
}

const help = `Kaaru: components for AI agents.

  npx kaaru list [category]          Show categories and variants
  npx kaaru search <words…>          Find variants by name, project, look or use
  npx kaaru info <category>/<variant> Show a variant's tags, use cases and props
  npx kaaru add <id> [<id>…]         Copy variants into components/kaaru/
  npx kaaru mcp                      Run an MCP server on stdio for agents
                                     (claude mcp add kaaru -- npx -y kaaru mcp)

Options: --dir <folder>  --registry <url|folder>  --force
Search:  --limit <n>  --json`

try {
  if (flags.help || !command) console.log(help)
  else if (command === "list") await list(rest[0])
  else if (command === "search") await search(rest)
  else if (command === "info") await info(rest[0] || "")
  else if (command === "add") await add(rest)
  else if (command === "mcp") await mcp()
  else {
    console.log(help)
    process.exitCode = 1
  }
} catch (err) {
  console.error(`kaaru: ${err.message}`)
  process.exitCode = 1
}
