/**
 * Image search in the browser, entirely on this device with free open models; the image itself
 * never leaves the page.
 *   CLIP (about 90MB)        what the picture looks like, against Kaaru's parts and the world's
 *                            interface names (lib/ui-vocabulary.mjs)
 *   Florence-2 (about 275MB) the text in it, with where each line sits, so "Previous 1 2 3 Next"
 *                            names pagination and a screen's blocks are named by their own words
 * Both are fetched in the background as soon as a page has loaded (see prefetchModel) and cached
 * by the browser after that. CLIP answers first; the text reading refines it a moment later.
 */

import { analyze, DTYPE, fromInt8, MODEL, NAMED, nameImage, nearest, normalize, padSquare, singular, worldEntry } from "./visual-shared.mjs"

type Index = {
  ids: string[]
  vecs: Float32Array[]
  parts: string[]
  partVecs: Float32Array[]
  probe?: Probe
  screenDir?: number[]
  world: { ids: string[]; vecs: Float32Array[] }
}
type Probe = { scale: number; W: number[][]; b: number[] }

export type Found = { part: string; name: string; p: number; scores: Map<string, number> }

/** A name from the world's interface names, and what Kaaru has for it. */
export type Named = {
  id: string
  name: string
  p: number
  /** The Kaaru part it is, when Kaaru has it. */
  part: string | null
  /** Kaaru parts that contain one, when Kaaru doesn't have it on its own. */
  parts: string[]
  /** Takes no "a": "pagination". */
  mass: boolean
}

export type Reading = {
  theme: "light" | "dark"
  /** A whole screen with several parts, or one part. */
  screen: boolean
  /** The Kaaru parts this image shows, the one to search first at the front. */
  found: Found[]
  /** What one part is, when sure, whether or not Kaaru has it. */
  named: Named | null
  /** When unsure: the closest names. */
  guesses: Named[]
  /** On a screen: what it shows that Kaaru doesn't have. */
  missing: Named[]
  /** Every component's likeness to the whole image. */
  scores: Map<string, number>
  /** The text reading: under way, done, or not available on this device. */
  text: "reading" | "done" | "off"
}

let indexP: Promise<Index> | null = null
function loadIndex(): Promise<Index> {
  indexP ??= fetch("/visual-index.json")
    .then((r) => r.json())
    .then((raw: { dims: number; ids: string[]; vecs: string; parts: string[]; partVecs: string; probe?: Probe; screenDir?: number[]; world: { ids: string[]; vecs: string } }) => {
      const unpack = (b64: string, n: number) => {
        const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
        const all = new Int8Array(bytes.buffer)
        return Array.from({ length: n }, (_, k) => fromInt8(all.subarray(k * raw.dims, (k + 1) * raw.dims)))
      }
      return {
        ids: raw.ids,
        vecs: unpack(raw.vecs, raw.ids.length),
        parts: raw.parts,
        partVecs: unpack(raw.partVecs, raw.parts.length),
        probe: raw.probe,
        screenDir: raw.screenDir,
        world: { ids: raw.world.ids, vecs: unpack(raw.world.vecs, raw.world.ids.length) },
      }
    })
  indexP.catch(() => (indexP = null))
  return indexP
}

/**
 * The models' files, fetched ahead into the same browser cache the model loader reads
 * ("transformers-cache", keyed by each file's address), without starting them. Runs on every
 * visit once the page has loaded, CLIP first; files already cached are skipped. Progress is
 * reported per model.
 */
const DTYPE_SUFFIX: Record<string, string> = { fp32: "", q8: "_quantized" }
const READER = "onnx-community/Florence-2-base-ft"
const MODELS = {
  image: { repo: MODEL, files: ["config.json", "preprocessor_config.json", `onnx/vision_model${DTYPE_SUFFIX[DTYPE as string] ?? `_${DTYPE}`}.onnx`] },
  text: {
    repo: READER,
    files: [
      "config.json",
      "generation_config.json",
      "preprocessor_config.json",
      "tokenizer.json",
      "tokenizer_config.json",
      ...["vision_encoder", "encoder_model", "embed_tokens", "decoder_model_merged"].map((f) => `onnx/${f}_quantized.onnx`),
    ],
  },
} as const
type Which = keyof typeof MODELS
const fileUrl = (repo: string, file: string) => `https://huggingface.co/${repo}/resolve/main/${file}`

/** Download progress of a model, 0 to 1, for the first search on this device. */
const progressListeners = new Set<(share: number, which: Which) => void>()
export function onModelProgress(fn: (share: number, which: Which) => void) {
  progressListeners.add(fn)
  return () => {
    progressListeners.delete(fn)
  }
}

async function prefetchOne(which: Which) {
  const { repo, files } = MODELS[which]
  const cache = await caches.open("transformers-cache")
  const missing: string[] = []
  for (const f of files) if (!(await cache.match(fileUrl(repo, f)))) missing.push(f)
  if (!missing.length) return
  const got = new Map<string, { loaded: number; total: number }>()
  const report = () => {
    let loaded = 0
    let total = 0
    for (const f of got.values()) {
      loaded += f.loaded
      total += f.total
    }
    progressListeners.forEach((fn) => fn(total ? loaded / total : 0, which))
  }
  await Promise.all(
    missing.map(async (f) => {
      const res = await fetch(fileUrl(repo, f))
      if (!res.ok || !res.body) throw new Error(`${f}: ${res.status}`)
      const total = Number(res.headers.get("content-length")) || 0
      const chunks: Uint8Array[] = []
      const reader = res.body.getReader()
      let loaded = 0
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        chunks.push(value)
        loaded += value.length
        got.set(f, { loaded, total: Math.max(total, loaded) })
        report()
      }
      // Stored only once whole, so a closed tab never leaves half a file behind.
      await cache.put(fileUrl(repo, f), new Response(new Blob(chunks as BlobPart[]), { headers: res.headers }))
    }),
  )
}

const prefetches: Partial<Record<Which, Promise<void>>> = {}
function prefetch(which: Which): Promise<void> {
  if (typeof caches === "undefined") return Promise.resolve()
  const p = (prefetches[which] ??= prefetchOne(which))
  p.catch(() => delete prefetches[which])
  return p
}

/** Fetches both models into the browser cache, the image model first. */
export function prefetchModel(): Promise<void> {
  return prefetch("image").then(() => prefetch("text"))
}

/** Runs the models in a worker, so the page keeps scrolling and typing while an image is read. */
function offMainThread(env: unknown) {
  const wasm = (env as { backends?: { onnx?: { wasm?: { proxy?: boolean; numThreads?: number } } } }).backends?.onnx?.wasm
  if (!wasm) return
  wasm.proxy = true
}

type Embed = (data: Uint8ClampedArray, width: number, height: number) => Promise<Float32Array>
let embedP: Promise<Embed> | null = null
function loadModel(): Promise<Embed> {
  embedP ??= (async () => {
    // A download already under way finishes first, so the files are never fetched twice.
    await prefetch("image").catch(() => {})
    const t = await import("@huggingface/transformers")
    t.env.allowLocalModels = false
    offMainThread(t.env)
    const processor = await t.AutoProcessor.from_pretrained(MODEL)
    // Bytes of each file as it arrives; the model file is nearly all of it.
    const files = new Map<string, { loaded: number; total: number }>()
    const vision = await t.CLIPVisionModelWithProjection.from_pretrained(MODEL, {
      dtype: DTYPE,
      progress_callback: (info: { status: string; file?: string; loaded?: number; total?: number }) => {
        if (info.status !== "progress" || !info.file || !info.total) return
        files.set(info.file, { loaded: info.loaded ?? 0, total: info.total })
        let loaded = 0
        let total = 0
        for (const f of files.values()) {
          loaded += f.loaded
          total += f.total
        }
        progressListeners.forEach((fn) => fn(total ? loaded / total : 0, "image"))
      },
    })
    return async (data: Uint8ClampedArray, width: number, height: number) => {
      const sq = padSquare(data, width, height)
      const image = new t.RawImage(sq.data, sq.side, sq.side, 4).rgb()
      const { image_embeds } = await vision(await processor(image))
      return normalize(image_embeds.data as Float32Array)
    }
  })()
  embedP.catch(() => (embedP = null))
  return embedP
}

/** A line of text read in an image, and its corners (x1,y1,…,x4,y4) in the image's pixels. */
type Line = { t: string; box: number[] }
type Read = (data: Uint8ClampedArray, width: number, height: number) => Promise<Line[]>
let readP: Promise<Read> | null = null
function loadReader(): Promise<Read> {
  readP ??= (async () => {
    await prefetch("text").catch(() => {})
    const t = await import("@huggingface/transformers")
    t.env.allowLocalModels = false
    offMainThread(t.env)
    const processor = await t.AutoProcessor.from_pretrained(READER)
    const model = await t.Florence2ForConditionalGeneration.from_pretrained(READER, { dtype: "q8" })
    // Text with where each line sits, so a screen's blocks are named by their own words.
    const task = "<OCR_WITH_REGION>"
    const prompts = (processor as unknown as { construct_prompts: (t: string) => string }).construct_prompts(task)
    return async (data: Uint8ClampedArray, width: number, height: number) => {
      // The reader squares every image, so a long strip's text gets squashed past reading.
      // Padding it (bottom or right, in its corner color) to at most 2:1 keeps the words whole and
      // their positions where they were; on the test images it named more of them right.
      const W = Math.max(width, Math.ceil(height / 2))
      const H = Math.max(height, Math.ceil(width / 2))
      let px = data
      if (W !== width || H !== height) {
        px = new Uint8ClampedArray(W * H * 4)
        const corner = data.subarray(0, 4)
        for (let i = 0; i < W * H; i++) px.set(corner, i * 4)
        for (let y = 0; y < height; y++) px.set(data.subarray(y * width * 4, (y + 1) * width * 4), y * W * 4)
      }
      const image = new t.RawImage(px, W, H, 4).rgb()
      const inputs = await processor(image, prompts)
      const ids = await model.generate({ ...inputs, max_new_tokens: 400 })
      const p = processor as unknown as {
        batch_decode: (ids: unknown, o: { skip_special_tokens: boolean }) => string[]
        post_process_generation: (text: string, task: string, size: [number, number]) => Record<string, { labels: string[]; quad_boxes: number[][] }>
      }
      const r = p.post_process_generation(p.batch_decode(ids, { skip_special_tokens: false })[0], task, image.size)[task]
      return r.labels.map((label, i) => ({ t: label.replace(/<\/?s>/g, "").trim(), box: r.quad_boxes[i] })).filter((l) => l.t)
    }
  })()
  readP.catch(() => (readP = null))
  return readP
}

/** Start the models early, when the image panel opens, so the first image reads sooner. */
export function warmUp() {
  void loadIndex()
  void loadModel().then(() => loadReader()).catch(() => {})
}

/** Part ids to the words the search field takes: "sidebar" → "sidebar", "kpi" → "kpi tile". */
let titles: Record<string, string> = {}
export function setPartTitles(map: Record<string, string>) {
  titles = map
}
export const partName = (id: string) => singular(titles[id] ?? id.replace(/-/g, " "))

/** The image's pixels, at most 1024px on the long side. */
function pixelsOf(img: HTMLImageElement) {
  const scale = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight))
  const width = Math.max(1, Math.round(img.naturalWidth * scale))
  const height = Math.max(1, Math.round(img.naturalHeight * scale))
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!
  ctx.drawImage(img, 0, 0, width, height)
  return { data: ctx.getImageData(0, 0, width, height).data, width, height }
}

const named = (x: { id: string; p: number }): Named => {
  const w = worldEntry(x.id) as { name: string; is?: string; in?: string[]; mass?: boolean }
  return { id: x.id, name: w.name, p: x.p, part: w.is ?? null, parts: w.in ?? [], mass: !!w.mass }
}

type Analyzed = Awaited<ReturnType<typeof analyze>>

/** One reading of an analyzed image, with the text lines read so far (none at first). */
function reading(r: Analyzed, lines: Line[], index: Index, text: Reading["text"]): Reading {
  const scores = nearest(r.whole, index.ids, index.vecs)
  const n = nameImage(r, lines, index)
  const base = { theme: r.theme as Reading["theme"], screen: r.screen as boolean, scores, text }
  if (r.screen) {
    const found: Found[] = []
    const missing: Named[] = []
    for (const b of n.blocks as { id: string; p: number; vec: Float32Array }[]) {
      const x = named(b)
      if (x.part) {
        if (!found.some((f) => f.part === x.part)) found.push({ part: x.part, name: partName(x.part), p: x.p, scores: nearest(b.vec, index.ids, index.vecs) })
      } else missing.push(x)
    }
    return { ...base, found, named: null, guesses: [], missing }
  }
  const top = named(n.whole[0])
  if (top.p < NAMED) {
    // Unsure: the closest few names, one per Kaaru part at most.
    const guesses: Named[] = []
    for (const x of n.whole.slice(0, 8).map(named)) {
      if (guesses.length === 3) break
      if (x.part && guesses.some((g) => g.part === x.part)) continue
      guesses.push(x)
    }
    return { ...base, found: [], named: null, guesses, missing: [] }
  }
  const found = top.part ? [{ part: top.part, name: partName(top.part), p: top.p, scores }] : []
  return { ...base, found, named: top, guesses: [], missing: [] }
}

/**
 * Reads an image: light or dark, one part or a screen, what it shows and the closest
 * components. Calls `onRead` twice: from the picture alone, then again with its text read.
 */
export async function readVisual(img: HTMLImageElement, onRead: (r: Reading) => void): Promise<void> {
  const [index, embed] = await Promise.all([loadIndex(), loadModel()])
  const { data, width, height } = pixelsOf(img)
  const r = await analyze(data, width, height, embed, index)
  onRead(reading(r, [], index, "reading"))
  try {
    const read = await loadReader()
    const lines = await read(data, width, height)
    onRead(reading(r, lines, index, "done"))
  } catch (e) {
    console.warn("Image search: the text reading isn't available here.", e)
    onRead(reading(r, [], index, "off"))
  }
}
