// Shared by the build script (Node) and image search (browser), so both sides read an image the
// same way and compare it against the same words.

/** The image model. Its vision half runs in the browser; the build uses both halves. */
import { WORLD, worldIndex } from "./ui-vocabulary.mjs"

export const MODEL = "Xenova/clip-vit-base-patch32"
export const DTYPE = "q8"
export const SIZE = 224

/**
 * Words for each part, as CLIP reads them best: a short description of how it looks on screen.
 * Each part's text fingerprint is the average over these phrasings.
 */
export const TEMPLATES = [
  "a screenshot of a {} in a web app",
  "a user interface {}",
  "a {} UI component",
]

/** What each part looks like, in plain words; better than the bare title for most parts. */
export const LOOKS_LIKE = {
  sidebar: "vertical navigation sidebar with a list of menu items",
  "top-bar": "horizontal top navigation bar with search and profile",
  header: "page header with a large title and buttons",
  card: "dashboard card panel",
  drawer: "side drawer panel with details",
  "top-up": "payment top-up panel with amounts",
  "mobile-header": "mobile app header with a large title",
  "tab-bar": "mobile bottom tab bar with icons",
  "workspace-switcher": "workspace switcher list",
  tabs: "row of tabs",
  "filter-bar": "filter bar with dropdowns and chips",
  "quick-actions": "grid of quick action buttons",
  "command-palette": "command palette search dialog",
  menu: "dropdown menu",
  button: "buttons",
  "icon-button": "round icon buttons",
  switch: "toggle switches",
  "range-slider": "range slider",
  kpi: "KPI stat tile with a big number",
  "kpi-band": "row of KPI numbers",
  figure: "big headline number",
  "stat-row": "row of statistics",
  "figure-strip": "strip of figures",
  "live-now": "live status strip",
  balance: "account balance card with amount",
  runway: "runway forecast bar",
  table: "data table with rows and columns",
  "rate-table": "price rate table",
  list: "list of items with avatars",
  credentials: "API keys credentials list",
  "payment-card": "credit card",
  "alert-board": "board of alerts",
  "action-queue": "queue of tasks",
  "deadline-strip": "deadline timeline strip",
  "step-progress": "step progress tracker",
  "chart-line": "line chart",
  "chart-area": "area chart",
  "series-explorer": "chart with series toggles",
  "chart-bar": "bar chart",
  "period-bars": "bar chart by period",
  "coverage-weeks": "weekly coverage grid",
  "chart-stacked": "stacked bar chart",
  "capacity-bars": "capacity bars",
  breakdown: "breakdown list with bars",
  "share-bar": "horizontal share bar",
  "capacity-strip": "capacity strip",
  waterfall: "waterfall chart",
  "variance-bars": "variance bar chart",
  "target-dots": "dot plot against targets",
  "dot-strip": "dot strip chart",
  "chart-donut": "donut chart",
  tally: "tally counts",
  waffle: "waffle chart grid",
  flow: "flow diagram",
  "route-map": "world map with routes",
  heatmap: "heatmap grid",
  "lane-timeline": "timeline with lanes",
  "trail-board": "trail board",
  gauge: "gauge dial",
  meter: "progress meter bar",
  sparkline: "small sparkline chart",
  verdict: "verdict summary card",
  dialog: "modal dialog",
  "empty-state": "empty state illustration",
  notifications: "notifications list",
  tag: "tags and badges",
  tooltip: "tooltip",
}

/**
 * Pads an image's pixels to a square with its own corner color, so a wide table or a tall sidebar
 * keeps its whole shape instead of losing its ends to a center crop.
 * Works on a plain RGBA buffer; returns the padded buffer and its side.
 */
export function padSquare(data, width, height) {
  const side = Math.max(width, height)
  const out = new Uint8ClampedArray(side * side * 4)
  const bg = [data[0], data[1], data[2], 255]
  for (let i = 0; i < side * side; i++) out.set(bg, i * 4)
  const ox = Math.floor((side - width) / 2)
  const oy = Math.floor((side - height) / 2)
  for (let y = 0; y < height; y++) {
    out.set(data.subarray(y * width * 4, (y + 1) * width * 4), ((y + oy) * side + ox) * 4)
  }
  return { data: out, side }
}

/** Unit-length vector, so a dot product is the cosine similarity. */
export function normalize(v) {
  let n = 0
  for (const x of v) n += x * x
  n = Math.sqrt(n) || 1
  return Float32Array.from(v, (x) => x / n)
}

/** int8 for the shipped index: a quarter of the size, and close enough for ranking. */
export const toInt8 = (v) => Int8Array.from(v, (x) => Math.max(-127, Math.min(127, Math.round(x * 127))))
export const fromInt8 = (v) => Float32Array.from(v, (x) => x / 127)

/** "Line charts" → "line chart", "Tallies" → "tally", "Switches" → "switch". */
export function singular(title) {
  const t = title.toLowerCase()
  if (/ies$/.test(t)) return t.replace(/ies$/, "y")
  if (/(ches|shes|xes|sses)$/.test(t)) return t.replace(/es$/, "")
  if (/s$/.test(t) && !/ss$/.test(t)) return t.slice(0, -1)
  return t
}

/** A region of an RGBA buffer, copied out as its own buffer. */
export function crop(data, width, { x, y, w, h }) {
  const out = new Uint8ClampedArray(w * h * 4)
  for (let r = 0; r < h; r++) out.set(data.subarray(((y + r) * width + x) * 4, ((y + r) * width + x + w) * 4), r * w * 4)
  return out
}

/** Light or dark, from the average brightness of the image. */
export function themeOf(data) {
  let sum = 0
  let n = 0
  for (let i = 0; i < data.length; i += 16) {
    sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
    n++
  }
  return sum / n < 110 ? "dark" : "light"
}

/**
 * Finds the blocks of a screenshot: cards, panels, a sidebar, a top bar. Recursively cuts the
 * image along gaps (an XY-cut), where a gap is a run of lines that are each one even color, so it
 * works on any background: the gray around a framed app, the white between cards, the edge of a
 * colored sidebar. Returns rectangles in the buffer's own pixels, largest first.
 */
export function segment(data, width, height) {
  // A small grid: one sample per `step` pixels.
  const step = Math.max(1, Math.round(Math.max(width, height) / 256))
  const gw = Math.floor(width / step)
  const gh = Math.floor(height / step)
  const rgb = new Int16Array(gw * gh * 3)
  for (let y = 0; y < gh; y++)
    for (let x = 0; x < gw; x++) {
      const i = (y * step * width + x * step) * 4
      rgb.set([data[i], data[i + 1], data[i + 2]], (y * gw + x) * 3)
    }
  const at = (x, y) => (y * gw + x) * 3

  // A line is even when nearly all its samples sit close to its usual color: the one most of
  // five evenly spaced samples agree on. A thin border crossing it is allowed.
  const near = (i, j) => Math.abs(rgb[i] - rgb[j]) + Math.abs(rgb[i + 1] - rgb[j + 1]) + Math.abs(rgb[i + 2] - rgb[j + 2]) <= 36
  const even = (horizontal, line, from, to) => {
    const n = to - from
    const idx = (k) => (horizontal ? at(k, line) : at(line, k))
    const probes = [0.1, 0.3, 0.5, 0.7, 0.9].map((f) => idx(from + Math.floor(n * f)))
    const ref = probes.find((p) => probes.filter((q) => near(p, q)).length >= 3)
    if (ref === undefined) return false
    let off = 0
    for (let k = from; k < to; k++) if (!near(idx(k), ref) && ++off > Math.max(1, n * 0.02)) return false
    return true
  }

  // Gaps of at least ~20px on a 1024px image; text lines and list rows sit closer than that.
  const minGap = Math.max(2, Math.round(gw * 0.02))
  const minSide = Math.max(4, Math.round(Math.min(gw, gh) * 0.05))
  const total = gw * gh
  const blocks = []
  // Runs of content between gaps along one direction, and the widest gap between them.
  const split = (x0, y0, x1, y1, horizontal) => {
    const span = horizontal ? y1 - y0 : x1 - x0
    const runs = []
    let widest = 0
    let start = -1
    let gap = 0
    for (let a = 0; a < span; a++) {
      const isGap = horizontal ? even(true, y0 + a, x0, x1) : even(false, x0 + a, y0, y1)
      if (!isGap) {
        if (start < 0) start = a
        else if (gap >= minGap) {
          runs.push([start, a - gap])
          widest = Math.max(widest, gap)
          start = a
        }
        gap = 0
      } else if (start >= 0) gap++
    }
    if (start >= 0) runs.push([start, span - gap])
    return { widest, parts: runs.map(([s, e]) => (horizontal ? [x0, y0 + s, x1, y0 + e] : [x0 + s, y0, x0 + e, y1])) }
  }
  const cut = (box, depth) => {
    const [x0, y0, x1, y1] = box
    if (x1 - x0 < minSide || y1 - y0 < minSide) return
    // A card-sized piece is a part, and so is a tall column on the left (a sidebar) or a long
    // strip at the top (a top bar): don't cut them into their lines.
    const w = x1 - x0
    const h = y1 - y0
    const column = h > 2.5 * w && h > gh * 0.5 && x0 < gw * 0.12
    const strip = w > 6 * h && w > gw * 0.5 && y0 < gh * 0.15
    if (depth > 0 && ((x1 - x0) * (y1 - y0) < total * 0.12 || column || strip)) return blocks.push(box)
    const rows = split(x0, y0, x1, y1, true)
    const cols = split(x0, y0, x1, y1, false)
    // Cut along the widest gap, whichever way it runs.
    const best = rows.parts.length > 1 && (cols.parts.length < 2 || rows.widest >= cols.widest) ? rows : cols.parts.length > 1 ? cols : null
    if (best && depth < 6) {
      for (const p of best.parts) cut(p, depth + 1)
      return
    }
    // One run that trims the box's margins: keep cutting inside the trimmed box.
    const only = rows.parts.length === 1 ? rows.parts[0] : cols.parts.length === 1 ? cols.parts[0] : null
    if (only && only.some((v, i) => v !== box[i]) && depth < 8) return cut(only, depth)
    blocks.push(box)
  }
  cut([0, 0, gw, gh], 0)

  const area = gw * gh
  return blocks
    .map(([a, b, c, d]) => ({ x: a * step, y: b * step, w: (c - a) * step, h: (d - b) * step }))
    .filter((r) => (r.w * r.h) / (step * step) >= area * 0.015)
    .sort((p, q) => q.w * q.h - p.w * p.h)
}

/** The parts a fingerprint most looks like, as shares that add to 1 (CLIP's own temperature). */
export function classify(vec, partVecs, parts) {
  const logits = partVecs.map((p) => {
    let s = 0
    for (let i = 0; i < p.length; i++) s += p[i] * vec[i]
    return 100 * s
  })
  const max = Math.max(...logits)
  const exp = logits.map((l) => Math.exp(l - max))
  const sum = exp.reduce((a, b) => a + b, 0)
  return parts.map((part, i) => ({ part, p: exp[i] / sum })).sort((a, b) => b.p - a.p)
}

/**
 * The parts a fingerprint most looks like: the trained part classifier mixed with CLIP's own word
 * match. Without a trained classifier in the index, a vote of the closest components is used.
 */
export const NEIGHBORS = 7
export function nameParts(vec, index) {
  const sims = index.vecs.map((v, j) => {
    let s = 0
    for (let i = 0; i < v.length; i++) s += v[i] * vec[i]
    return [s, index.ids[j].split("/")[0]]
  })
  sims.sort((a, b) => b[0] - a[0])
  const votes = new Map()
  let total = 0
  for (const [s, part] of sims.slice(0, NEIGHBORS)) {
    const w = Math.exp((s - sims[0][0]) / 0.02)
    votes.set(part, (votes.get(part) ?? 0) + w)
    total += w
  }
  const words = new Map(classify(vec, index.partVecs, index.parts).map((x) => [x.part, x.p]))
  const learned = index.probe ? new Map(probeParts(vec, index).map((x) => [x.part, x.p])) : null
  return index.parts
    .map((part) => {
      const vote = (votes.get(part) ?? 0) / total
      const word = words.get(part) ?? 0
      // On real screenshots the trained classifier plus CLIP's words name the part best (right
      // first ~2 in 5, in the top three ~3 in 5); look-alike votes only help on our own previews.
      const p = learned ? 0.7 * (learned.get(part) ?? 0) + 0.3 * word : 0.85 * vote + 0.15 * word
      return { part, p }
    })
    .sort((a, b) => b.p - a.p)
}

/** Shares from the trained part classifier (scripts/train-part-probe.mjs), if the index has one. */
export function probeParts(vec, index) {
  const { W, b, scale } = index.probe
  const logits = W.map((w, c) => {
    let s = b[c]
    for (let i = 0; i < w.length; i++) s += w[i] * vec[i]
    return s * scale
  })
  const max = Math.max(...logits)
  const e = logits.map((l) => Math.exp(l - max))
  const sum = e.reduce((x, y) => x + y, 0)
  return index.parts.map((part, c) => ({ part, p: e[c] / sum })).sort((a, b) => b.p - a.p)
}

/** Cosine similarity of every component to a fingerprint, as a map from id to score. */
export function nearest(vec, ids, vecs) {
  const out = new Map()
  ids.forEach((id, k) => {
    const v = vecs[k]
    let s = 0
    for (let i = 0; i < v.length; i++) s += v[i] * vec[i]
    out.set(id, s)
  })
  return out
}

/** Below this share, a part name is a guess not worth showing. */
export const SURE = 0.2

/**
 * Parts a screen gives away by where they sit: a column running down the left edge is the
 * sidebar, and a thin strip across the top is the top bar.
 */
export function byPlace(rect, width, height) {
  if (rect.x < width * 0.12 && rect.h > height * 0.55 && rect.w < width * 0.3) return { part: "sidebar", p: 0.9 }
  if (rect.y < height * 0.15 && rect.w > width * 0.55 && rect.h < height * 0.12) return { part: "top-bar", p: 0.9 }
  return null
}

/** Words for a whole app screen and for one component, for telling the two apart. */
export const SCREEN_LIKE = [
  "a screenshot of a full web app dashboard page with a sidebar, a header and many cards",
  "a full screen of a software admin interface",
  "a whole app screen layout with navigation and several panels",
]
export const PART_LIKE = [
  "a close-up of a single user interface component",
  "one card or widget from an app, cropped",
  "a zoomed-in UI element on a plain background",
]

/**
 * Whether an image is a whole screen rather than one part: CLIP's own sense of "screen" against
 * "close-up", nudged by how many separate blocks the image splits into. Right on about 4 of 5
 * of the test shots, both kinds.
 */
export function isScreen(whole, blocks, index) {
  if (blocks < 2) return false
  if (!index.screenDir) return blocks >= 3
  let d = 0
  for (let i = 0; i < whole.length; i++) d += whole[i] * index.screenDir[i]
  return d * 100 + 0.1 * Math.min(blocks, 6) > 0.7
}

/**
 * Reads an image the same way everywhere (browser search and the build's test): its light or
 * dark, whether it is one part or a whole screen, and the parts it shows.
 *
 * `embed(data, width, height)` returns a unit fingerprint (CLIP in the browser or in Node).
 * Returns the whole image's reading plus, for a screen, each block found in it, most prominent first.
 */
export async function analyze(data, width, height, embed, index) {
  const theme = themeOf(data)
  const whole = await embed(data, width, height)
  const wholeParts = nameParts(whole, index)

  // A screen: three or more sizable blocks, none of which is nearly the whole image.
  const area = width * height
  const blocks = segment(data, width, height)
  const screen = isScreen(whole, blocks.length, index)

  const found = []
  const parts = []
  if (screen) {
    for (const rect of blocks.filter((b) => b.w * b.h >= area * 0.02).slice(0, 8)) {
      const vec = await embed(crop(data, width, rect), rect.w, rect.h)
      const place = byPlace(rect, width, height)
      parts.push({ rect, vec, place })
      const top = place ?? nameParts(vec, index)[0]
      if (top.p < SURE) continue
      const same = found.find((f) => f.part === top.part)
      if (same) continue
      found.push({ part: top.part, p: top.p, rect, vec })
    }
  }
  found.sort((a, b) => b.p - a.p)
  return { theme, screen, whole, wholeParts, found, blocks: parts, width, height }
}

/**
 * Names what an analyzed image shows against the world's names, with the text read in it
 * (`lines`: { t, box } in the analyzed image's pixels; empty when not read yet).
 *   whole   the whole image's names, best first
 *   blocks  for a screen, each block's top name, most sure first, one per name
 */
export function nameImage(r, lines, index) {
  const whole = nameWorld(r.whole, textIn(lines, null), index)
  const blocks = []
  for (const b of r.blocks) {
    const top = b.place ? { id: b.place.part, p: b.place.p } : nameWorld(b.vec, textIn(lines, b.rect), index)[0]
    if (top.p < NAMED || blocks.some((x) => x.id === top.id)) continue
    blocks.push({ ...top, rect: b.rect, vec: b.vec })
  }
  blocks.sort((a, b) => b.p - a.p)
  return { whole, blocks }
}

/**
 * Naming against the world's interface names, not only Kaaru's parts. Three signals, mixed with
 * weights tuned on 58 test images (28 real design shots, 30 elements Kaaru lacks):
 *   clip   the picture against each name's words and look (CLIP, zero-shot)
 *   probe  the classifier trained on Kaaru's own parts, for names that are a Kaaru part
 *   text   cue words read in the image ("Previous 1 2 3 Next" gives away pagination)
 * At a mixed score of NAMED or more the top name was right about 9 times in 10.
 */
export const MIX = { clip: 0.25, probe: 0.5, text: 0.3 }
export const NAMED = 0.2

let world = null
const worldOf = () => (world ??= worldIndex())
export const worldEntry = (id) => worldOf().byId.get(id)

/** How strongly the text read in an image points at each name, 0 to 1. */
export function textCues(text) {
  const out = new Map()
  if (!text) return out
  const t = text.toLowerCase()
  for (const c of worldOf().cues) {
    let s = 0
    for (const r of c.res) if (r.re.test(t)) s += r.strength
    if (s) out.set(c.id, Math.min(1, s))
  }
  return out
}

/** World names for a fingerprint and the text inside it, best first: { id, p }. */
export function nameWorld(vec, text, index) {
  const { ids, vecs } = index.world
  const logits = vecs.map((w) => {
    let s = 0
    for (let i = 0; i < w.length; i++) s += w[i] * vec[i]
    return 100 * s
  })
  const max = Math.max(...logits)
  const e = logits.map((l) => Math.exp(l - max))
  const sum = e.reduce((a, b) => a + b, 0)
  const probe = index.probe ? new Map(probeParts(vec, index).map((x) => [x.part, x.p])) : new Map()
  const cues = textCues(text)
  return ids
    .map((id, k) => {
      const w = worldEntry(id)
      const own = w?.is === id ? (probe.get(id) ?? 0) : 0
      return { id, p: MIX.clip * (e[k] / sum) + MIX.probe * own + MIX.text * (cues.get(id) ?? 0) }
    })
    .sort((a, b) => b.p - a.p)
}

/** The text lines whose middle falls inside a block, joined the way the cues expect. */
export function textIn(lines, rect) {
  if (!lines?.length) return ""
  const inside = rect
    ? lines.filter((l) => {
        const xs = l.box.filter((_, i) => i % 2 === 0)
        const ys = l.box.filter((_, i) => i % 2 === 1)
        const cx = (Math.min(...xs) + Math.max(...xs)) / 2
        const cy = (Math.min(...ys) + Math.max(...ys)) / 2
        return cx >= rect.x && cx < rect.x + rect.w && cy >= rect.y && cy < rect.y + rect.h
      })
    : lines
  return inside.map((l) => l.t).join(" · ")
}

export { WORLD }
