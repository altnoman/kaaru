// Search by color: a dozen hue swatches plus Neutral, matched against each variant's accent
// colors (the saturated colors its source draws with, worked out at build time).

export type Swatch = { id: string; label: string; hex: string; hue?: number }

export const SWATCHES: Swatch[] = [
  { id: "red", label: "Red", hex: "#e5484d", hue: 358 },
  { id: "orange", label: "Orange", hex: "#f76b15", hue: 24 },
  { id: "amber", label: "Amber", hex: "#ffb224", hue: 42 },
  { id: "yellow", label: "Yellow", hex: "#f5d90a", hue: 58 },
  { id: "lime", label: "Lime", hex: "#99d52a", hue: 82 },
  { id: "green", label: "Green", hex: "#30a46c", hue: 140 },
  { id: "teal", label: "Teal", hex: "#12a594", hue: 172 },
  { id: "cyan", label: "Cyan", hex: "#05a2c2", hue: 192 },
  { id: "blue", label: "Blue", hex: "#3e63dd", hue: 220 },
  { id: "violet", label: "Violet", hex: "#6e56cf", hue: 254 },
  { id: "purple", label: "Purple", hex: "#ab4aba", hue: 290 },
  { id: "pink", label: "Pink", hex: "#d6409f", hue: 322 },
  { id: "neutral", label: "Neutral", hex: "#8b8d98" },
]

function hueOf(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  if (!d) return 0
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return (h * 60 + 360) % 360
}

const gap = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b))

const HUED = SWATCHES.filter((s) => s.hue !== undefined)

/** The swatch whose hue is closest, so every accent belongs to exactly one swatch. */
function nearest(hex: string) {
  const h = hueOf(hex)
  return HUED.reduce((best, s) => (gap(h, s.hue!) < gap(h, best.hue!) ? s : best)).id
}

export const isHex = (v: string) => /^#[0-9a-f]{6}$/i.test(v)

/** Hue (0–360), saturation and lightness (0–1) of a #rrggbb color. */
export function hsl(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  return { h: hueOf(hex), s, l }
}

const toHex = (r: number, g: number, b: number) =>
  "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("")

/** HSV (hue 0–360, saturation and value 0–1) to #rrggbb, for the color picker. */
export function hsvToHex(h: number, s: number, v: number) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1))
  }
  return toHex(f(5) * 255, f(3) * 255, f(1) * 255)
}

/** #rrggbb to HSV, so typing a hex moves the picker. */
export function hexToHsv(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const r = ((n >> 16) & 255) / 255
  const g = ((n >> 8) & 255) / 255
  const b = (n & 255) / 255
  const max = Math.max(r, g, b)
  const d = max - Math.min(r, g, b)
  return { h: hueOf(hex), s: max === 0 ? 0 : d / max, v: max }
}

// A picked color counts as gray below this saturation, and then means "no accent", like Neutral.
const GRAY = 0.14

/** True when an accent is close to a freely picked color: near in hue, not far in lightness. */
function nearHex(accents: string[], hex: string) {
  const p = hsl(hex)
  if (p.s < GRAY) return accents.length === 0
  return accents.some((a) => {
    const c = hsl(a)
    return gap(c.h, p.h) <= 20 && Math.abs(c.l - p.l) <= 0.32
  })
}

/**
 * The look of an image: up to three main colors (none when it is mostly gray), whether it is a light
 * or a dark picture, and a small thumbnail to show it by. Read from a 48px copy, so any size is quick.
 */
export function readImage(img: HTMLImageElement): { colors: string[]; theme: "light" | "dark"; thumb: string } {
  const size = 48
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  if (!ctx) return { colors: [], theme: "light", thumb: "" }
  ctx.drawImage(img, 0, 0, size, size)
  const px = ctx.getImageData(0, 0, size, size).data
  // 24 hue bins, each weighted by how colorful its pixels are, with their summed color.
  const bins = Array.from({ length: 24 }, () => ({ w: 0, r: 0, g: 0, b: 0, n: 0 }))
  let light = 0
  let count = 0
  for (let i = 0; i < px.length; i += 4) {
    if (px[i + 3] < 128) continue
    const r = px[i], g = px[i + 1], b = px[i + 2]
    const c = hsl(toHex(r, g, b))
    light += c.l
    count++
    if (c.s < 0.22 || c.l < 0.12 || c.l > 0.92) continue
    const bin = bins[Math.floor(c.h / 15) % 24]
    bin.w += c.s
    bin.r += r
    bin.g += g
    bin.b += b
    bin.n++
  }
  const theme = count && light / count < 0.45 ? "dark" : "light"
  // A color has to cover a little of the picture to count (1.5%), not a stray dot; next-door bins
  // are one color, so a bin beside a stronger one is skipped.
  const ranked = bins
    .map((bin, i) => ({ ...bin, i }))
    .filter((bin) => count && bin.n >= count * 0.015)
    .sort((x, y) => y.w - x.w)
  const picked: typeof ranked = []
  for (const bin of ranked) {
    if (picked.length === 3) break
    if (picked.some((p) => Math.min(Math.abs(p.i - bin.i), 24 - Math.abs(p.i - bin.i)) <= 1)) continue
    picked.push(bin)
  }
  const colors = picked.map((bin) => toHex(bin.r / bin.n, bin.g / bin.n, bin.b / bin.n))
  // The thumbnail keeps the image's shape, 96px on its long side.
  const t = document.createElement("canvas")
  const k = 96 / Math.max(img.naturalWidth || 96, img.naturalHeight || 96)
  t.width = Math.max(1, Math.round((img.naturalWidth || 96) * k))
  t.height = Math.max(1, Math.round((img.naturalHeight || 96) * k))
  t.getContext("2d")?.drawImage(img, 0, 0, t.width, t.height)
  return { colors, theme, thumb: t.toDataURL("image/jpeg", 0.8) }
}

/** An image search, as the color filter holds it: "img:" and the colors read from it. */
export const IMAGE = "img:"
export const isImage = (v: string) => v.startsWith(IMAGE)
export const imageColors = (v: string) => v.slice(IMAGE.length).split(",").filter(isHex)

/** Any accent near any of the image's colors; an image with no color leaves the filter to light or dark. */
function nearImage(accents: string[], colors: string[]) {
  if (!colors.length) return true
  return colors.some((hex) => {
    const p = hsl(hex)
    return accents.some((a) => {
      const c = hsl(a)
      return c.s >= GRAY && gap(c.h, p.h) <= 24 && Math.abs(c.l - p.l) <= 0.4
    })
  })
}

/**
 * True when one of the accents belongs to the swatch; Neutral means no accent at all. A #rrggbb
 * value (picked freely, or read from an image) matches accents near that color.
 */
export function matchesColor(accents: string[] = [], swatchId: string) {
  if (isImage(swatchId)) return nearImage(accents, imageColors(swatchId))
  if (isHex(swatchId)) return nearHex(accents, swatchId)
  if (!SWATCHES.some((x) => x.id === swatchId)) return true
  if (swatchId === "neutral") return accents.length === 0
  return accents.some((a) => nearest(a) === swatchId)
}
