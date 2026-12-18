// Adds the world's interface names (lib/ui-vocabulary.mjs) to public/visual-index.json: one CLIP
// text fingerprint per name, from its name, two other words for it and what it looks like. Image
// search uses them to name what a picture shows even when Kaaru has no such part.
//
//   node scripts/build-world-index.mjs     after build-visual-index.mjs

import { readFileSync, writeFileSync } from "node:fs"
import { embedTexts } from "./visual-embed.mjs"
import { WORLD } from "../lib/ui-vocabulary.mjs"
import { TEMPLATES, normalize, toInt8 } from "../lib/visual-shared.mjs"

const index = JSON.parse(readFileSync("public/visual-index.json", "utf8"))
const vecs = []
for (const w of WORLD) {
  const texts = [w.name, ...(w.also ?? []).slice(0, 2)].flatMap((n) => TEMPLATES.map((t) => t.replace("{}", n)))
  if (w.looks) texts.push(...TEMPLATES.map((t) => t.replace("{}", w.looks)), w.looks, w.looks)
  const each = await embedTexts(texts)
  vecs.push(normalize(each[0].map((_, i) => each.reduce((s, v) => s + v[i], 0))))
}
const pack = (list) => Buffer.from(Int8Array.from(list.flatMap((v) => [...toInt8(v)])).buffer).toString("base64")
index.world = { ids: WORLD.map((w) => w.id), vecs: pack(vecs) }
writeFileSync("public/visual-index.json", JSON.stringify(index))
console.log(`world names: ${WORLD.length}`)
