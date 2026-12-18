// Loads CLIP once and reads an image file or a list of phrases into unit fingerprints, the same
// way the browser reads a pasted image. Shared by build-visual-index and eval-visual-search.

import sharp from "sharp"
import {
  AutoProcessor,
  AutoTokenizer,
  CLIPTextModelWithProjection,
  CLIPVisionModelWithProjection,
  RawImage,
} from "@huggingface/transformers"

import { DTYPE, MODEL, normalize, padSquare } from "../lib/visual-shared.mjs"
import { env } from "@huggingface/transformers"

// Node's fetch keeps dropping on the large model files from Hugging Face, so the build reads a
// local copy: fetch it once with scripts/fetch-model.sh into .cache/models.
env.localModelPath = ".cache/models/"
env.allowRemoteModels = false

const dtype = process.env.DTYPE ?? DTYPE
const processor = await AutoProcessor.from_pretrained(MODEL)
const vision = await CLIPVisionModelWithProjection.from_pretrained(MODEL, { dtype })
const tokenizer = await AutoTokenizer.from_pretrained(MODEL)
const text = await CLIPTextModelWithProjection.from_pretrained(MODEL, { dtype: DTYPE })

/** Pixels of an image file (or a region of it), shrunk to fit `max` px, as RGBA. */
export async function pixels(file, region, max = 448) {
  let img = sharp(file)
  if (region) img = img.extract(region)
  const { data, info } = await img
    .resize({ width: max, height: max, fit: "inside", withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  return { data: new Uint8ClampedArray(data.buffer, data.byteOffset, data.length), width: info.width, height: info.height }
}

/** Shrink, pad to a square with the corner color, embed. */
export async function embedPixels({ data, width, height }) {
  const sq = padSquare(data, width, height)
  const image = new RawImage(sq.data, sq.side, sq.side, 4).rgb()
  const { image_embeds } = await vision(await processor(image))
  return normalize(image_embeds.data)
}

export const embedFile = async (file, region) => embedPixels(await pixels(file, region))

/** For analyze(): fingerprint a raw RGBA buffer. */
export const embedRaw = (data, width, height) => embedPixels({ data, width, height })

export async function embedTexts(phrases) {
  const inputs = tokenizer(phrases, { padding: true, truncation: true })
  const { text_embeds } = await text(inputs)
  const dims = text_embeds.dims[1]
  return phrases.map((_, i) => normalize(text_embeds.data.slice(i * dims, (i + 1) * dims)))
}
