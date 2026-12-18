// Scores image search on a labeled set of real screenshots (.cache/testset/labels.json):
//   part images:  is the right part named first, or in the top 3? Are the 3 closest components of that part?
//   screen images: how many of the visible parts are found, and how many found parts are real?
//
//   node scripts/eval-visual-search.mjs [--verbose]

import { readFileSync } from "node:fs"
import { embedRaw, pixels } from "./visual-embed.mjs"
import { analyze, fromInt8, nearest } from "../lib/visual-shared.mjs"

const verbose = process.argv.includes("--verbose")
const raw = JSON.parse(readFileSync("public/visual-index.json", "utf8"))
const unpack = (b64, n) => {
  const all = new Int8Array(Buffer.from(b64, "base64"))
  return Array.from({ length: n }, (_, k) => fromInt8(all.subarray(k * raw.dims, (k + 1) * raw.dims)))
}
const index = { ids: raw.ids, vecs: unpack(raw.vecs, raw.ids.length), parts: raw.parts, partVecs: unpack(raw.partVecs, raw.parts.length), probe: raw.probe, screenDir: raw.screenDir }
const categoryOf = (id) => id.split("/")[0]

const labels = JSON.parse(readFileSync(".cache/testset/labels.json", "utf8"))
const score = { part: { n: 0, top1: 0, top3: 0, near3: 0, kindOk: 0 }, screen: { n: 0, recall: 0, precision: 0, kindOk: 0 } }

for (const l of labels) {
  const px = await pixels(`.cache/testset/${l.file}`, undefined, 1024)
  const r = await analyze(px.data, px.width, px.height, embedRaw, index)
  if (l.kind === "part") {
    const s = score.part
    s.n++
    const names = r.wholeParts.slice(0, 3).map((x) => x.part)
    const hit1 = l.expect.includes(names[0])
    const hit3 = names.some((n) => l.expect.includes(n))
    const near = [...nearest(r.whole, index.ids, index.vecs)].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id]) => categoryOf(id))
    const nearHit = near.filter((c) => l.expect.includes(c)).length / 3
    s.top1 += hit1
    s.top3 += hit3
    s.near3 += nearHit
    s.kindOk += !r.screen
    if (verbose || !hit3) console.log(`${hit1 ? "✓" : hit3 ? "~" : "✗"} ${l.file} want ${l.expect.join("/")} got ${names.join(", ")} near ${near.join(",")}${r.screen ? " [called a screen]" : ""}  (${l.note})`)
  } else {
    const s = score.screen
    s.n++
    const got = r.found.map((f) => f.part)
    const rec = l.expect.length ? l.expect.filter((e) => got.includes(e)).length / l.expect.length : 0
    const prec = got.length ? got.filter((g) => l.expect.includes(g)).length / got.length : 0
    s.recall += rec
    s.precision += prec
    s.kindOk += r.screen
    if (verbose || rec < 0.5) console.log(`${rec >= 0.5 ? "✓" : "✗"} ${l.file} want ${l.expect.join(",")} got ${got.join(",") || "-"}${r.screen ? "" : " [called a part: " + r.wholeParts[0].part + "]"}  (${l.note})`)
  }
}
const pct = (a, n) => `${Math.round((100 * a) / Math.max(1, n))}%`
const P = score.part
const S = score.screen
console.log(`\nparts (${P.n}): named first ${pct(P.top1, P.n)}, in top 3 ${pct(P.top3, P.n)}, 3 closest of that part ${pct(P.near3, P.n)}, kept as a part ${pct(P.kindOk, P.n)}`)
console.log(`screens (${S.n}): parts found ${pct(S.recall, S.n)}, found parts real ${pct(S.precision, S.n)}, seen as a screen ${pct(S.kindOk, S.n)}`)
