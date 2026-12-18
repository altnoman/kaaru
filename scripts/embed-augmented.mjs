// Embeds every preview shot several ways (gray, hue-turned, cropped, padded, shrunk) so the part
// classifier learns what a part is shaped like, not what color it happens to be.
// Writes .cache/augmented.json: [{ part, vec: number[] }]. Used by train-part-probe.mjs.

import { readFileSync, writeFileSync } from "node:fs"
import sharp from "sharp"
import { embedPixels } from "./visual-embed.mjs"

const registry = JSON.parse(readFileSync("public/registry.json", "utf8"))
const variants = registry.categories.flatMap((c) => c.variants.map((v) => ({ id: v.id, part: c.id })))

const raw = async (img) => {
  const { data, info } = await img
    .resize({ width: 448, height: 448, fit: "inside", withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  return { data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.length), width: info.width, height: info.height }
}

const ways = [
  (f) => sharp(f),
  (f) => sharp(f).grayscale(),
  (f) => sharp(f).modulate({ hue: 120 }),
  (f) => sharp(f).modulate({ hue: 240, saturation: 0.6 }),
  (f) => sharp(f).negate({ alpha: false }),
  async (f) => {
    const m = await sharp(f).metadata()
    const w = Math.round(m.width * 0.8)
    const h = Math.round(m.height * 0.8)
    return sharp(f).extract({ left: Math.round((m.width - w) / 2), top: Math.round((m.height - h) / 2), width: w, height: h })
  },
  async (f) => {
    const m = await sharp(f).metadata()
    const p = Math.round(Math.max(m.width, m.height) * 0.15)
    return sharp(f).extend({ top: p, bottom: p, left: p, right: p, background: "#ffffff" })
  },
  async (f) => {
    const m = await sharp(f).metadata()
    return sharp(await sharp(f).resize(Math.max(16, Math.round(m.width * 0.4))).png().toBuffer()).resize(m.width)
  },
]

const out = []
let n = 0
for (const v of variants) {
  const file = `.cache/shots/${v.id.replace("/", "__")}.png`
  for (const way of ways) {
    const img = await way(file)
    out.push({ part: v.part, id: v.id, vec: [...(await embedPixels(await raw(img)))].map((x) => Math.round(x * 1e4) / 1e4) })
  }
  if (++n % 50 === 0) console.log(`${n} of ${variants.length}`)
}
writeFileSync(".cache/augmented.json", JSON.stringify(out))
console.log(`augmented: ${out.length} embeddings`)
