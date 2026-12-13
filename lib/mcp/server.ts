// The catalog's remote MCP server (served at /mcp). Read-only: it shares its tools with
// `npx kaaru mcp` (cli/lib) but leaves out add_components, since it can't write to a project.
//
// Vercel doesn't ship public/ with the function, so the manifest is bundled at build time
// and per-variant files are fetched from the deployment's own static files, then the live site.
import { createMcpHandler } from "@modelcontextprotocol/server"

import { createKaaruServer } from "@/cli/lib/server.js"
import { SITE } from "@/cli/lib/tools.js"
import registry from "@/public/registry.json"

type RegistryItem = { id: string; title: string; license?: string; dependencies?: string[]; files: { path: string; content: string }[] }

const manifest: unknown = registry
const version = (registry as { version: string }).version

// Hosts this deployment answers on. The request's own origin is only trusted when it is one of
// these, so a forged Host header can't point the fetch somewhere else.
const ownHosts = new Set(
  [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL, process.env.VERCEL_PROJECT_PRODUCTION_URL, new URL(SITE).host].filter(Boolean),
)
const isLocal = (host: string) => /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)

function origins(request?: Request): string[] {
  const list: string[] = []
  if (request) {
    const url = new URL(request.url)
    if (isLocal(url.host) || ownHosts.has(url.host)) list.push(url.origin)
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) list.push(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
  list.push(SITE)
  return [...new Set(list)]
}

const items = new Map<string, RegistryItem>()

async function loadItem(id: string, request?: Request): Promise<RegistryItem> {
  const cached = items.get(id)
  if (cached) return cached
  let lastError = ""
  for (const origin of origins(request)) {
    try {
      const res = await fetch(`${origin}/r/${id}.json`, { headers: { accept: "application/json" } })
      if (!res.ok) {
        lastError = `${res.status} from ${origin}`
        continue
      }
      const item = (await res.json()) as RegistryItem
      if (items.size > 500) items.clear()
      items.set(id, item)
      return item
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err)
    }
  }
  throw new Error(`Couldn't load the files for ${id} (${lastError}).`)
}

export const mcpHandler = createMcpHandler(
  ({ requestInfo }) =>
    createKaaruServer(
      {
        loadManifest: async () => manifest,
        loadItem: (id: string) => loadItem(id, requestInfo),
      },
      { version },
    ),
  { onerror: (err) => console.error(`[mcp] ${err.message}`) },
)
