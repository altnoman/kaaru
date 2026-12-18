// Writes lib/announce.generated.json: the newest Library and Site entries from CHANGELOG.md, as
// short notification texts. lib/server/announce.ts sends each one once, when production starts.
import { readFileSync, writeFileSync } from "node:fs"
import { createHash } from "node:crypto"

const md = readFileSync(new URL("../CHANGELOG.md", import.meta.url), "utf8")
const registry = JSON.parse(readFileSync(new URL("../public/registry.json", import.meta.url), "utf8"))
const families = new Set((registry.families ?? []).map((f) => String(f.id ?? f).toLowerCase()))

/** The first dated entry under a "## Section": its date and first bullet. */
function latest(section) {
  const start = md.indexOf(`\n## ${section}\n`)
  if (start === -1) return null
  const rest = md.slice(start + section.length + 5)
  const end = rest.search(/\n## /)
  const body = end === -1 ? rest : rest.slice(0, end)
  const m = body.match(/### (\d{4}-\d{2}-\d{2})\n+([\s\S]*?)(?=\n### |\n*$)/)
  if (!m) return null
  const bullet = m[2].split("\n").find((l) => l.startsWith("- "))
  return bullet ? { date: m[1], text: bullet.slice(2) } : null
}

const plain = (s) => s.replace(/\*\*(.+?)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
const short = (s, n = 150) => {
  const first = plain(s).split(/(?<=\.)\s/)[0]
  return first.length <= n ? first.replace(/:$/, ".") : `${first.slice(0, n).replace(/[\s,;:(]+\S*$/, "")}…`
}

const items = []
const lib = latest("Library")
if (lib) {
  const name = lib.text.match(/^\*\*([^*]+)\*\*/)?.[1]
  const fam = name?.toLowerCase()
  items.push({
    id: `library-${lib.date}-${createHash("sha1").update(lib.text).digest("hex").slice(0, 8)}`,
    title: name ? `New in Kaaru: the ${name} look` : "New components in Kaaru",
    body: short(lib.text),
    url: fam && families.has(fam) ? `/looks/${fam}` : "/",
  })
}
const site = latest("Site")
if (site) {
  items.push({
    id: `site-${site.date}-${createHash("sha1").update(site.text).digest("hex").slice(0, 8)}`,
    title: "Kaaru updated",
    body: short(site.text),
    url: "/",
  })
}

writeFileSync(new URL("../lib/announce.generated.json", import.meta.url), JSON.stringify(items, null, 2) + "\n")
console.log(`announce: ${items.map((i) => i.id).join(", ") || "nothing"}`)
