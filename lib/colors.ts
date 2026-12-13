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

/** True when one of the accents belongs to the swatch; Neutral means no accent at all. */
export function matchesColor(accents: string[] = [], swatchId: string) {
  if (!SWATCHES.some((x) => x.id === swatchId)) return true
  if (swatchId === "neutral") return accents.length === 0
  return accents.some((a) => nearest(a) === swatchId)
}
