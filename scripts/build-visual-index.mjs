// Builds public/visual-index.json: an image fingerprint for every component (from the shots in
// .cache/shots) and a text fingerprint for every part's name. Image search loads it once and
// compares a pasted image against both: the closest components, and the part it most looks like.
//
//   node scripts/shoot-previews.mjs        first, with the site running
//   node scripts/build-visual-index.mjs

import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { embedFile, embedTexts } from "./visual-embed.mjs"
import { DTYPE, LOOKS_LIKE, MODEL, PART_LIKE, SCREEN_LIKE, TEMPLATES, normalize, toInt8 } from "../lib/visual-shared.mjs"

const registry = JSON.parse(readFileSync("public/registry.json", "utf8"))
const variants = registry.categories.flatMap((c) => c.variants.map((v) => ({ id: v.id, category: c.id })))

const ids = []
const vecs = []
let missing = 0
for (const v of variants) {
  const file = `.cache/shots/${v.id.replace("/", "__")}.png`
  if (!existsSync(file)) {
    missing++
    continue
  }
  ids.push(v.id)
  vecs.push(await embedFile(file))
  if (ids.length % 100 === 0) console.log(`${ids.length} images`)
}

// One text fingerprint per part: the mean of a few phrasings of what it looks like.
const parts = registry.categories.map((c) => c.id)
const partVecs = []
for (const id of parts) {
  const look = LOOKS_LIKE[id] ?? registry.categories.find((c) => c.id === id).title.toLowerCase()
  const each = await embedTexts(TEMPLATES.map((t) => t.replace("{}", look)))
  const mean = new Float32Array(each[0].length)
  for (const e of each) e.forEach((x, i) => (mean[i] += x / each.length))
  partVecs.push(normalize(mean))
}

const pack = (list) => Buffer.from(Int8Array.from(list.flatMap((v) => [...toInt8(v)])).buffer).toString("base64")
const dims = vecs[0].length
// The direction from "one component" to "a whole app screen" in CLIP's space.
const mean = (vs) => normalize(vs[0].map((_, i) => vs.reduce((t, v) => t + v[i], 0)))
const towardScreen = mean(await embedTexts(SCREEN_LIKE))
const towardPart = mean(await embedTexts(PART_LIKE))
const screenDir = towardScreen.map((x, i) => Math.round((x - towardPart[i]) * 1e4) / 1e4)

writeFileSync(
  "public/visual-index.json",
  JSON.stringify({ model: MODEL, dtype: DTYPE, dims, ids, vecs: pack(vecs), parts, partVecs: pack(partVecs), screenDir }),
)
console.log(`visual index: ${ids.length} images, ${parts.length} parts, ${dims} dims${missing ? `, ${missing} shots missing` : ""}`)
