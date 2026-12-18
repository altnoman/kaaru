/**
 * Image search in the browser: reads a pasted image with CLIP, entirely on this device.
 * The model (about 90MB) and the catalog's fingerprints are fetched in the background as soon as
 * a page has loaded (see prefetchModel), and cached by the browser after that; the model only
 * starts on the first image search. The image itself never leaves the page.
 */

import { analyze, DTYPE, fromInt8, MODEL, nearest, normalize, padSquare, singular } from "./visual-shared.mjs"

type Index = { ids: string[]; vecs: Float32Array[]; parts: string[]; partVecs: Float32Array[]; probe?: Probe; screenDir?: number[] }
type Probe = { scale: number; W: number[][]; b: number[] }

export type Found = { part: string; name: string; p: number; scores: Map<string, number> }

export type Reading = {
  theme: "light" | "dark"
  /** A whole screen with several parts, or one part. */
  screen: boolean
  /** The parts this image shows, the one to search first at the front. Empty when unsure. */
  found: Found[]
  /** Every component's likeness to the whole image. */
  scores: Map<string, number>
}

let indexP: Promise<Index> | null = null
function loadIndex(): Promise<Index> {
  indexP ??= fetch("/visual-index.json")
    .then((r) => r.json())
    .then((raw: { dims: number; ids: string[]; vecs: string; parts: string[]; partVecs: string; probe?: Probe; screenDir?: number[] }) => {
      const unpack = (b64: string, n: number) => {
        const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))
        const all = new Int8Array(bytes.buffer)
        return Array.from({ length: n }, (_, k) => fromInt8(all.subarray(k * raw.dims, (k + 1) * raw.dims)))
      }
      return { ids: raw.ids, vecs: unpack(raw.vecs, raw.ids.length), parts: raw.parts, partVecs: unpack(raw.partVecs, raw.parts.length), probe: raw.probe, screenDir: raw.screenDir }
    })
  indexP.catch(() => (indexP = null))
  return indexP
}

/** Download progress of the model, 0 to 1, for the first search on this device. */
const progressListeners = new Set<(share: number) => void>()
export function onModelProgress(fn: (share: number) => void) {
  progressListeners.add(fn)
  return () => {
    progressListeners.delete(fn)
  }
}

/**
 * The model's files, fetched ahead into the same browser cache the model loader reads
 * ("transformers-cache", keyed by each file's address), without starting the model. Runs on
 * every visit once the page has loaded; files already cached are skipped.
 */
const DTYPE_SUFFIX: Record<string, string> = { fp32: "", q8: "_quantized" }
const MODEL_FILES = ["config.json", "preprocessor_config.json", `onnx/vision_model${DTYPE_SUFFIX[DTYPE as string] ?? `_${DTYPE}`}.onnx`]
const fileUrl = (file: string) => `https://huggingface.co/${MODEL}/resolve/main/${file}`
let prefetchP: Promise<void> | null = null
export function prefetchModel(): Promise<void> {
  prefetchP ??= (async () => {
    if (typeof caches === "undefined") return
    const cache = await caches.open("transformers-cache")
    const missing: string[] = []
    for (const f of MODEL_FILES) if (!(await cache.match(fileUrl(f)))) missing.push(f)
    if (!missing.length) return
    const got = new Map<string, { loaded: number; total: number }>()
    const report = () => {
      let loaded = 0
      let total = 0
      for (const f of got.values()) {
        loaded += f.loaded
        total += f.total
      }
      progressListeners.forEach((fn) => fn(total ? loaded / total : 0))
    }
    await Promise.all(
      missing.map(async (f) => {
        const res = await fetch(fileUrl(f))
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
        await cache.put(fileUrl(f), new Response(new Blob(chunks as BlobPart[]), { headers: res.headers }))
      }),
    )
  })()
  prefetchP.catch(() => (prefetchP = null))
  return prefetchP
}

type Embed = (data: Uint8ClampedArray, width: number, height: number) => Promise<Float32Array>
let embedP: Promise<Embed> | null = null
function loadModel(): Promise<Embed> {
  embedP ??= (async () => {
    // A download already under way finishes first, so the files are never fetched twice.
    await prefetchModel().catch(() => {})
    const t = await import("@huggingface/transformers")
    t.env.allowLocalModels = false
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
        progressListeners.forEach((fn) => fn(total ? loaded / total : 0))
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

/** Start fetching the model and fingerprints early, e.g. when the image panel opens. */
export function warmUp() {
  void loadIndex()
  void loadModel()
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

/** Reads an image: light or dark, one part or a screen, the parts it shows, and the closest components. */
export async function readVisual(img: HTMLImageElement): Promise<Reading> {
  const [index, embed] = await Promise.all([loadIndex(), loadModel()])
  const { data, width, height } = pixelsOf(img)
  const r = await analyze(data, width, height, embed, index)
  const scores = nearest(r.whole, index.ids, index.vecs)
  const found: Found[] = r.screen
    ? r.found.map((f: { part: string; p: number; vec: Float32Array }) => ({
        part: f.part,
        name: partName(f.part),
        p: f.p,
        scores: nearest(f.vec, index.ids, index.vecs),
      }))
    : r.wholeParts[0].p >= 0.2
      ? [{ part: r.wholeParts[0].part, name: partName(r.wholeParts[0].part), p: r.wholeParts[0].p, scores }]
      : []
  return { theme: r.theme as Reading["theme"], screen: r.screen, found, scores }
}
