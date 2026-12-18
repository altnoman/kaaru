/**
 * Kaaru avatar engine. People do not upload photos; they build a head-and-shoulders portrait from
 * swappable parts. Everything here is plain data and string math, so it runs on the server, in the
 * browser and in OG image routes alike.
 *
 * Drawing grid: a 64 x 64 box, framed like a passport photo. The head is centered on x = 32, the
 * crown sits at y = 11, the temples are 14 wide on each side at y = 25, the eyes sit on y = 30.5
 * and the shoulders fill the bottom edge. Shapes are flat fills; shading is a darker or lighter
 * flat shape on top, never a stroke, gradient or shadow.
 */

// ---------------------------------------------------------------------------------------------
// Options

const FACES = [
  { id: "oval", label: "Oval" },
  { id: "round", label: "Round" },
  { id: "square", label: "Square" },
  { id: "heart", label: "Heart" },
  { id: "long", label: "Long" },
  { id: "diamond", label: "Diamond" },
  { id: "soft-square", label: "Soft square" },
  { id: "wide", label: "Wide" },
  { id: "pear", label: "Pear" },
] as const

const HAIRS = [
  { id: "short", label: "Short" },
  { id: "buzz", label: "Buzz cut" },
  { id: "fade", label: "Fade" },
  { id: "side-part", label: "Side part" },
  { id: "quiff", label: "Quiff" },
  { id: "slick", label: "Slick back" },
  { id: "curly", label: "Curly" },
  { id: "afro", label: "Afro" },
  { id: "locs", label: "Locs" },
  { id: "wavy", label: "Wavy" },
  { id: "long", label: "Long" },
  { id: "bun", label: "Bun" },
  { id: "ponytail", label: "Ponytail" },
  { id: "bald", label: "Bald" },
  { id: "cap", label: "Cap" },
  { id: "beanie", label: "Beanie" },
  { id: "turban", label: "Turban" },
  { id: "hijab", label: "Hijab" },
  { id: "headwrap", label: "Headwrap" },
] as const

const EYES = [
  { id: "dot", label: "Dot" },
  { id: "bright", label: "Bright" },
  { id: "oval", label: "Oval" },
  { id: "wide", label: "Wide" },
  { id: "smile", label: "Smiling" },
  { id: "wink", label: "Wink" },
  { id: "sleepy", label: "Sleepy" },
  { id: "narrow", label: "Narrow" },
] as const

const BROWS = [
  { id: "natural", label: "Natural" },
  { id: "flat", label: "Flat" },
  { id: "thick", label: "Thick" },
  { id: "arched", label: "Arched" },
  { id: "focused", label: "Focused" },
  { id: "thin", label: "Thin" },
] as const

const NOSES = [
  { id: "soft", label: "Soft" },
  { id: "button", label: "Button" },
  { id: "straight", label: "Straight" },
  { id: "wide", label: "Wide" },
  { id: "pointed", label: "Pointed" },
  { id: "rounded", label: "Rounded" },
] as const

const MOUTHS = [
  { id: "smile", label: "Smile" },
  { id: "grin", label: "Grin" },
  { id: "soft", label: "Soft smile" },
  { id: "smirk", label: "Smirk" },
  { id: "calm", label: "Calm" },
  { id: "neutral", label: "Neutral" },
  { id: "serious", label: "Serious" },
  { id: "open", label: "Surprised" },
  { id: "laugh", label: "Laugh" },
  { id: "tongue", label: "Tongue out" },
] as const

const FACIAL_HAIRS = [
  { id: "none", label: "None" },
  { id: "stubble", label: "Stubble" },
  { id: "moustache", label: "Moustache" },
  { id: "handlebar", label: "Handlebar" },
  { id: "goatee", label: "Goatee" },
  { id: "chin-strap", label: "Chin strap" },
  { id: "short-beard", label: "Short beard" },
  { id: "full-beard", label: "Full beard" },
  { id: "long-beard", label: "Long beard" },
] as const

const GLASSES = [
  { id: "none", label: "None" },
  { id: "round", label: "Round" },
  { id: "square", label: "Square" },
  { id: "browline", label: "Browline" },
  { id: "wire", label: "Wire" },
  { id: "aviator", label: "Aviator" },
  { id: "sunglasses", label: "Sunglasses" },
] as const

const TOPS = [
  { id: "crew", label: "Crew tee" },
  { id: "v-neck", label: "V-neck tee" },
  { id: "hoodie", label: "Hoodie" },
  { id: "shirt", label: "Collared shirt" },
  { id: "polo", label: "Polo" },
  { id: "blazer", label: "Blazer" },
  { id: "sweater", label: "Sweater" },
  { id: "kurta", label: "Kurta" },
  { id: "turtleneck", label: "Turtleneck" },
  { id: "jacket", label: "Bomber jacket" },
] as const

const ACCESSORIES = [
  { id: "none", label: "None" },
  { id: "studs", label: "Stud earrings" },
  { id: "hoops", label: "Hoop earrings" },
  { id: "earbuds", label: "Earbuds" },
  { id: "headphones", label: "Headphones" },
  { id: "pen", label: "Pen behind ear" },
  { id: "chain", label: "Chain" },
] as const

const SKINS = [
  { id: "porcelain", label: "Porcelain", value: "#fbe2d0" },
  { id: "fair", label: "Fair", value: "#f4cfb2" },
  { id: "light", label: "Light", value: "#ecbd99" },
  { id: "warm", label: "Warm light", value: "#e2aa81" },
  { id: "medium", label: "Medium", value: "#d09468" },
  { id: "olive", label: "Olive", value: "#bf8a5b" },
  { id: "tan", label: "Tan", value: "#a9714a" },
  { id: "brown", label: "Brown", value: "#8c5a3a" },
  { id: "dark", label: "Dark", value: "#6c4329" },
  { id: "deep", label: "Deep", value: "#4c2f1f" },
] as const

const HAIR_COLORS = [
  { id: "black", label: "Black", value: "#1f1b1a" },
  { id: "soft-black", label: "Soft black", value: "#332824" },
  { id: "dark-brown", label: "Dark brown", value: "#4a3228" },
  { id: "brown", label: "Brown", value: "#6b4630" },
  { id: "chestnut", label: "Chestnut", value: "#8a5536" },
  { id: "auburn", label: "Auburn", value: "#9c4a2c" },
  { id: "copper", label: "Copper", value: "#c06a38" },
  { id: "dark-blonde", label: "Dark blonde", value: "#b48a57" },
  { id: "blonde", label: "Blonde", value: "#ddb978" },
  { id: "platinum", label: "Platinum", value: "#ece0c4" },
  { id: "gray", label: "Gray", value: "#9b9893" },
  { id: "white", label: "White", value: "#e9e6e1" },
  { id: "blue", label: "Blue", value: "#3f63a8" },
  { id: "pink", label: "Pink", value: "#d77ea0" },
] as const

const CLOTH_COLORS = [
  { id: "navy", label: "Navy", value: "#26375c" },
  { id: "charcoal", label: "Charcoal", value: "#3a3c40" },
  { id: "white", label: "White", value: "#f3f1ec" },
  { id: "heather", label: "Heather gray", value: "#a9abad" },
  { id: "sky", label: "Sky", value: "#7fb1dc" },
  { id: "teal", label: "Teal", value: "#2f7f80" },
  { id: "forest", label: "Forest", value: "#2f5a43" },
  { id: "sage", label: "Sage", value: "#9db493" },
  { id: "mustard", label: "Mustard", value: "#d9a63c" },
  { id: "rust", label: "Rust", value: "#b85a35" },
  { id: "maroon", label: "Maroon", value: "#7a2e3a" },
  { id: "lavender", label: "Lavender", value: "#a99bd3" },
  { id: "sand", label: "Sand", value: "#d8c4a2" },
  { id: "black", label: "Black", value: "#1e1f22" },
] as const

const BACKGROUNDS = [
  { id: "mist", label: "Mist", value: "#e6e9ee" },
  { id: "sky", label: "Sky", value: "#cfe3f5" },
  { id: "mint", label: "Mint", value: "#cdeadb" },
  { id: "sage", label: "Sage", value: "#d9e3cf" },
  { id: "butter", label: "Butter", value: "#f6e7b6" },
  { id: "peach", label: "Peach", value: "#f8d6c0" },
  { id: "rose", label: "Rose", value: "#f3d0d6" },
  { id: "lilac", label: "Lilac", value: "#ddd5f1" },
  { id: "sand", label: "Sand", value: "#ece2d2" },
  { id: "seafoam", label: "Seafoam", value: "#c7e6e6" },
  { id: "slate", label: "Slate", value: "#4c5868" },
  { id: "ink", label: "Ink", value: "#22283a" },
] as const

type Ids<T extends readonly { id: string }[]> = T[number]["id"]

export type FaceId = Ids<typeof FACES>
export type HairId = Ids<typeof HAIRS>
export type EyesId = Ids<typeof EYES>
export type BrowsId = Ids<typeof BROWS>
export type NoseId = Ids<typeof NOSES>
export type MouthId = Ids<typeof MOUTHS>
export type FacialHairId = Ids<typeof FACIAL_HAIRS>
export type GlassesId = Ids<typeof GLASSES>
export type TopId = Ids<typeof TOPS>
export type AccessoryId = Ids<typeof ACCESSORIES>

/**
 * A saved avatar. Color fields hold palette ids (such as "navy"), not raw hex, so a palette can be
 * retuned later without rewriting stored avatars. `hatColor` paints the cap, beanie, turban, hijab
 * and headwrap.
 */
export type AvatarSpec = {
  v: 1
  background: string
  skin: string
  face: FaceId
  hair: HairId
  hairColor: string
  hatColor: string
  eyes: EyesId
  brows: BrowsId
  nose: NoseId
  mouth: MouthId
  facialHair: FacialHairId
  glasses: GlassesId
  top: TopId
  topColor: string
  accessory: AccessoryId
}

export type AvatarOption = { id: string; label: string }
export type AvatarColor = { id: string; label: string; value: string }

/** Every part's options in display order, and every color field's palette. */
export const AVATAR_PARTS = {
  face: FACES,
  hair: HAIRS,
  eyes: EYES,
  brows: BROWS,
  nose: NOSES,
  mouth: MOUTHS,
  facialHair: FACIAL_HAIRS,
  glasses: GLASSES,
  top: TOPS,
  accessory: ACCESSORIES,
  skin: SKINS,
  hairColor: HAIR_COLORS,
  hatColor: CLOTH_COLORS,
  topColor: CLOTH_COLORS,
  background: BACKGROUNDS,
} as const

export type AvatarPartKey = "face" | "hair" | "eyes" | "brows" | "nose" | "mouth" | "facialHair" | "glasses" | "top" | "accessory"
export type AvatarColorKey = "skin" | "hairColor" | "hatColor" | "topColor" | "background"

/** Hair options that are headwear: they hide the hair and use `hatColor`. */
export const HEADWEAR: readonly HairId[] = ["cap", "beanie", "turban", "hijab", "headwrap"]

// ---------------------------------------------------------------------------------------------
// Seeds

function hash(s: string): number {
  let h = 2166136261 >>> 0
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619) >>> 0
  }
  // A final avalanche so near-identical seeds ("a1", "a2") land far apart.
  h ^= h >>> 16
  h = Math.imul(h, 2246822507) >>> 0
  h ^= h >>> 13
  h = Math.imul(h, 3266489909) >>> 0
  h ^= h >>> 16
  return h >>> 0
}

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const pick = <T,>(r: () => number, list: readonly T[]): T => list[Math.floor(r() * list.length) % list.length]

// Default avatars stay masculine-presenting: short styles, and a beard about half the time.
const DEFAULT_HAIR: HairId[] = ["short", "short", "buzz", "fade", "fade", "side-part", "side-part", "quiff", "slick", "curly", "curly", "bald"]
const DEFAULT_EYES: EyesId[] = ["dot", "bright", "bright", "oval", "smile", "dot"]
const DEFAULT_BROWS: BrowsId[] = ["natural", "natural", "flat", "thick", "thick", "arched"]
const DEFAULT_MOUTHS: MouthId[] = ["smile", "soft", "soft", "grin", "smirk", "calm", "smile"]
const DEFAULT_BEARDS: FacialHairId[] = ["stubble", "stubble", "short-beard", "short-beard", "full-beard", "moustache", "goatee", "chin-strap"]
const DEFAULT_GLASSES: GlassesId[] = ["round", "square", "browline", "wire", "square"]
const DEFAULT_TOPS: TopId[] = ["crew", "crew", "v-neck", "hoodie", "shirt", "polo", "blazer", "sweater", "kurta", "turtleneck", "jacket"]
const DEFAULT_TOP_COLORS = ["navy", "charcoal", "white", "heather", "sky", "teal", "forest", "sage", "mustard", "rust", "maroon", "sand", "black"]
const DEFAULT_BACKGROUNDS = ["mist", "sky", "mint", "sage", "butter", "peach", "rose", "lilac", "sand", "seafoam"]

/** A distinct, good-looking avatar for a seed (a user id or email). The same seed always draws the same one. */
export function defaultAvatar(seed: string): AvatarSpec {
  const r = rng(hash(String(seed)))
  const skinIndex = Math.floor(r() * SKINS.length)
  const skin = SKINS[skinIndex].id
  // Hair color that reads as natural for the skin tone.
  const hairColor =
    skinIndex >= 6
      ? pick(r, ["black", "black", "soft-black", "dark-brown"])
      : skinIndex >= 4
        ? pick(r, ["black", "soft-black", "dark-brown", "dark-brown", "brown"])
        : pick(r, ["soft-black", "dark-brown", "brown", "chestnut", "auburn", "copper", "dark-blonde", "blonde", "brown"])
  const hair = pick(r, DEFAULT_HAIR)
  const facialHair: FacialHairId = r() < 0.5 ? pick(r, DEFAULT_BEARDS) : "none"
  const glasses: GlassesId = r() < 0.3 ? pick(r, DEFAULT_GLASSES) : "none"
  const accessoryRoll = r()
  const accessory: AccessoryId = accessoryRoll < 0.08 ? "headphones" : accessoryRoll < 0.13 ? "pen" : accessoryRoll < 0.18 ? "earbuds" : "none"
  const topColor = pick(r, DEFAULT_TOP_COLORS)
  // Keep the background and the shirt apart so the shoulders never melt into the backdrop.
  let background = pick(r, DEFAULT_BACKGROUNDS)
  if ((topColor === "sky" && background === "sky") || (topColor === "sage" && background === "sage") || (topColor === "sand" && background === "sand")) {
    background = "mist"
  }
  return {
    v: 1,
    background,
    skin,
    face: pick(r, FACES).id,
    hair,
    hairColor,
    hatColor: pick(r, ["navy", "charcoal", "black", "forest", "maroon", "rust", "mustard"]),
    eyes: pick(r, DEFAULT_EYES),
    brows: pick(r, DEFAULT_BROWS),
    nose: pick(r, NOSES).id,
    mouth: pick(r, DEFAULT_MOUTHS),
    facialHair: hair === "bald" && facialHair === "none" ? "short-beard" : facialHair,
    glasses,
    top: pick(r, DEFAULT_TOPS),
    topColor,
    accessory,
  }
}

const has = (list: readonly { id: string }[], v: unknown): boolean => typeof v === "string" && list.some((o) => o.id === v)

function color(list: readonly AvatarColor[], v: unknown): string | undefined {
  if (typeof v !== "string") return undefined
  const byId = list.find((o) => o.id === v)
  if (byId) return byId.id
  const byValue = list.find((o) => o.value.toLowerCase() === v.toLowerCase())
  return byValue?.id
}

/** Checks a stored avatar (JSON from the database). Anything unknown or missing falls back to the seed's default. */
export function normalizeAvatar(x: unknown, seed: string): AvatarSpec {
  const d = defaultAvatar(seed)
  if (!x || typeof x !== "object") return d
  const o = x as Record<string, unknown>
  const part = <K extends AvatarPartKey>(key: K): AvatarSpec[K] => (has(AVATAR_PARTS[key], o[key]) ? (o[key] as AvatarSpec[K]) : d[key])
  return {
    v: 1,
    background: color(BACKGROUNDS, o.background) ?? d.background,
    skin: color(SKINS, o.skin) ?? d.skin,
    face: part("face"),
    hair: part("hair"),
    hairColor: color(HAIR_COLORS, o.hairColor) ?? d.hairColor,
    hatColor: color(CLOTH_COLORS, o.hatColor) ?? d.hatColor,
    eyes: part("eyes"),
    brows: part("brows"),
    nose: part("nose"),
    mouth: part("mouth"),
    facialHair: part("facialHair"),
    glasses: part("glasses"),
    top: part("top"),
    topColor: color(CLOTH_COLORS, o.topColor) ?? d.topColor,
    accessory: part("accessory"),
  }
}

// ---------------------------------------------------------------------------------------------
// Color math

function rgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "")
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}

function mix(a: string, b: string, t: number): string {
  const x = rgb(a)
  const y = rgb(b)
  return (
    "#" +
    [0, 1, 2]
      .map((i) => Math.round(x[i] + (y[i] - x[i]) * t))
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("")
  )
}

/** Relative luminance, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const [r, g, b] = rgb(hex).map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const valueOf = (list: readonly AvatarColor[], id: string) => (list.find((o) => o.id === id) ?? list[0]).value

/** The hex value behind a color field of a spec. */
export function avatarColor(key: AvatarColorKey, id: string): string {
  return valueOf(AVATAR_PARTS[key], id)
}

// Shade toward a warm brown so dark skin and hair shading never turns gray.
const DARK = "#2a1610"
const INK = "#2b2320"

// ---------------------------------------------------------------------------------------------
// Drawing

/** One SVG element. Attribute names are SVG's own (kebab-case). */
export type SvgNode = { tag: "path" | "circle" | "ellipse" | "rect" | "g"; attrs: Record<string, string | number>; children?: SvgNode[] }

const p = (d: string, fill: string, extra: Record<string, string | number> = {}): SvgNode => ({ tag: "path", attrs: { d, fill, ...extra } })
const circle = (cx: number, cy: number, r: number, fill: string, extra: Record<string, string | number> = {}): SvgNode => ({ tag: "circle", attrs: { cx, cy, r, fill, ...extra } })
const ellipse = (cx: number, cy: number, rx: number, ry: number, fill: string, extra: Record<string, string | number> = {}): SvgNode => ({
  tag: "ellipse",
  attrs: { cx, cy, rx, ry, fill, ...extra },
})
const g = (children: SvgNode[], attrs: Record<string, string | number> = {}): SvgNode => ({ tag: "g", attrs, children })
/** The same shapes flipped onto the other side of the face. */
const mirror = (children: SvgNode[]): SvgNode => g(children, { transform: "matrix(-1 0 0 1 64 0)" })
const both = (children: SvgNode[]): SvgNode[] => [...children, mirror(children)]

const n = (v: number) => Math.round(v * 100) / 100

/** A rounded rectangle as path data. */
function rr(x: number, y: number, w: number, h: number, r: number): string {
  const q = Math.min(r, w / 2, h / 2)
  return `M${n(x + q)} ${n(y)}H${n(x + w - q)}A${n(q)} ${n(q)} 0 0 1 ${n(x + w)} ${n(y + q)}V${n(y + h - q)}A${n(q)} ${n(q)} 0 0 1 ${n(x + w - q)} ${n(y + h)}H${n(x + q)}A${n(q)} ${n(q)} 0 0 1 ${n(x)} ${n(y + h - q)}V${n(y + q)}A${n(q)} ${n(q)} 0 0 1 ${n(x + q)} ${n(y)}Z`
}

/** An ellipse as path data, for rings cut with even-odd. */
function ep(cx: number, cy: number, rx: number, ry: number): string {
  return `M${n(cx - rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 1 0 ${n(cx + rx)} ${n(cy)}A${n(rx)} ${n(ry)} 0 1 0 ${n(cx - rx)} ${n(cy)}Z`
}

const EO = { "fill-rule": "evenodd" }

// Face geometry. c: half width at the cheekbones (y 32); j: how far the jaw reaches out on its way
// down; k: half width of the chin; b: the chin's lowest point.
type Shape = { c: number; j: number; k: number; b: number }
const SHAPES: Record<FaceId, Shape> = {
  oval: { c: 13.6, j: 9.5, k: 3.4, b: 45.4 },
  round: { c: 14.6, j: 13, k: 4.6, b: 44.6 },
  square: { c: 14.2, j: 14, k: 7.2, b: 45 },
  heart: { c: 14.2, j: 7.6, k: 2.4, b: 45.6 },
  long: { c: 13, j: 10, k: 4, b: 47.2 },
  diamond: { c: 15, j: 8.4, k: 2.8, b: 45.6 },
  "soft-square": { c: 14, j: 12.6, k: 5.8, b: 45.4 },
  wide: { c: 15.4, j: 13.6, k: 5.6, b: 44.6 },
  pear: { c: 14, j: 15, k: 6.6, b: 45.6 },
}

function facePath(s: Shape, grow = 0): string {
  const { c, j, k } = s
  const b = s.b + grow
  const R = (dx: number) => n(32 + dx)
  const L = (dx: number) => n(32 - dx)
  return [
    `M32 ${n(11 - grow)}`,
    `C40.5 ${n(11 - grow)} ${R(14 + grow)} 16.5 ${R(14 + grow)} 25`,
    `C${R(14 + grow)} 28 ${R(c + grow)} 29.5 ${R(c + grow)} 32`,
    `C${R(c + grow)} 37 ${R(j + grow)} ${n(b - 1.4)} ${R(k + grow * 0.6)} ${n(b - 0.5)}`,
    `Q32 ${n(b + 0.5)} ${L(k + grow * 0.6)} ${n(b - 0.5)}`,
    `C${L(j + grow)} ${n(b - 1.4)} ${L(c + grow)} 37 ${L(c + grow)} 32`,
    `C${L(c + grow)} 29.5 ${L(14 + grow)} 28 ${L(14 + grow)} 25`,
    `C${L(14 + grow)} 16.5 23.5 ${n(11 - grow)} 32 ${n(11 - grow)}Z`,
  ].join("")
}

/** The face's half width at a height, read off the cheek curve; for ears and glasses arms. */
const sideAt = (s: Shape) => (14 + s.c) / 2 + 0.2

type Ctx = {
  s: Shape
  skin: string
  skinShade: string
  skinDeep: string
  hair: string
  hairHi: string
  hairLo: string
  hat: string
  hatHi: string
  hatLo: string
  top: string
  topHi: string
  topLo: string
  brow: string
}

// ----- hair ---------------------------------------------------------------------------------

type Layers = { back: SvgNode[]; mid: SvgNode[]; front: SvgNode[]; coversEars?: boolean; hidesBrows?: boolean }

// The short cap every close crop builds on: crown 2.4 above the head, sideburns to the ear tops.
const CROP =
  "M17.3 29C16.2 21.5 17 15 22 11.4C25.5 9.2 29 8.6 32 8.6C35 8.6 38.5 9.2 42 11.4C47 15 47.8 21.5 46.7 29L45.5 29C45.4 25.8 45 23.4 44 21.6C41.4 20.4 38.6 19.4 35.2 19.6C33.6 19.7 32.6 20.3 31.2 20.1C28 19.6 24.6 20.2 20 21.6C19 23.4 18.6 25.8 18.5 29Z"
// A sleek pulled-back cap (bun, ponytail): no fringe, clean rounded hairline.
const SLEEK =
  "M17.4 28C16.6 20 18.4 13.4 23 10.8C26 9.2 29 8.8 32 8.8C35 8.8 38 9.2 41 10.8C45.6 13.4 47.4 20 46.6 28L45.4 28C45.2 24 44.4 21 42.6 19.2C39.6 17.6 36 17.4 32 17.4C28 17.4 24.4 17.6 21.4 19.2C19.6 21 18.8 24 18.6 28Z"

function hairLayers(id: HairId, x: Ctx): Layers {
  const { hair: h, hairHi: hi, hairLo: lo } = x
  const shine = (d: string) => p(d, hi)
  switch (id) {
    case "short":
      return {
        back: [],
        mid: [],
        front: [
          p(CROP, h),
          shine("M22.4 13.6C26 11 30.8 10.4 35.4 11.1C31 11.8 26.8 13 23.6 15.4Z"),
          p("M31.2 20.1C33 18.6 35.4 17.6 38 17.4C36.4 18.4 35.6 19.2 35.2 19.6C33.6 19.7 32.6 20.3 31.2 20.1Z", lo),
        ],
      }
    case "buzz": {
      const c = mix(h, x.skin, 0.4)
      return {
        back: [],
        mid: [],
        front: [
          p(
            "M17.6 28C16.8 20.5 17.8 14.6 22.4 11.6C25.6 9.8 28.8 9.4 32 9.4C35.2 9.4 38.4 9.8 41.6 11.6C46.2 14.6 47.2 20.5 46.4 28L45.4 28C45.2 25 44.8 22.8 43.8 21.2C40 19.6 36 19.2 32 19.2C28 19.2 24 19.6 20.2 21.2C19.2 22.8 18.8 25 18.6 28Z",
            c,
          ),
          p("M22.6 13.8C25.8 11.8 29.6 11.2 33.6 11.5C29.8 12.2 26.4 13.4 23.8 15.4Z", mix(c, "#ffffff", 0.14)),
        ],
      }
    }
    case "fade": {
      const side = mix(h, x.skin, 0.55)
      return {
        back: [],
        mid: [],
        front: [
          p("M17.6 28.5C16.8 22 17.6 17 20.8 14L43.2 14C46.4 17 47.2 22 46.4 28.5L45.4 28.5C45.2 25.4 44.6 23 43.4 21.4L20.6 21.4C19.4 23 18.8 25.4 18.6 28.5Z", side),
          p("M18.6 21.8C17.8 14.6 23.2 8 32 7.8C40.8 8 46.2 14.6 45.4 21.8C42.4 20 38.8 19 35.4 19.2C33.6 19.4 32.4 20 30.8 19.8C27 19.2 22.6 19.8 18.6 21.8Z", h),
          shine("M22.6 12.8C26 9.8 31 9.2 35.6 9.8C31 10.8 26.8 12.2 23.8 14.6Z"),
          p("M30.8 19.8C32.8 18 35.4 17 38.4 16.8C36.6 17.8 35.8 18.6 35.4 19.2C33.6 19.4 32.4 20 30.8 19.8Z", lo),
        ],
      }
    }
    case "side-part":
      return {
        back: [],
        mid: [],
        front: [
          p(
            "M17.3 29C16 21 17.2 14 22.6 10.6C25 9.2 27.4 8.6 29.6 8.4L27.4 13.8C24.2 15.2 21.4 17.8 20.2 21.6C19 23.6 18.6 26 18.5 29Z",
            h,
          ),
          p(
            "M31 8.2C34.8 8 38.8 8.8 42.2 10.8C47.2 14 48 21.4 46.7 29L45.5 29C45.4 26 45 23.6 44 21.8C40.4 17.6 35.4 15.4 28.8 15.2C27.4 15.2 26.4 15.6 25.4 16.2C26.6 13 28.4 10.2 31 8.2Z",
            h,
          ),
          shine("M33 10.2C37 9.8 41 11 43.6 13.6C40.4 12.4 36.8 11.8 33.4 12Z"),
          p("M28.8 15.2C33.6 15.4 38.6 16.8 42.6 20.2C38.8 18.4 34.6 17.6 30.6 17.6C29.4 17.6 28.4 17.8 27.4 18.2C27.6 16.8 28 15.8 28.8 15.2Z", lo),
        ],
      }
    case "quiff":
      return {
        back: [],
        mid: [],
        front: [
          p(
            "M17.3 29C16.2 22 16.8 16 20.6 12.4C22.6 10.6 24.8 9.6 26.6 9.2C27.6 6.6 30.6 4.8 34.4 4.8C38.8 4.8 42.4 6.8 43.4 10C46.8 12.8 47.8 20 46.7 29L45.5 29C45.4 25.8 45 23.4 44 21.6C41.8 19.6 39.4 18.2 37 17.8C33.4 17.2 29.6 18.4 26.6 19C24.2 19.6 22 20.4 20 21.6C19 23.4 18.6 25.8 18.5 29Z",
            h,
          ),
          shine("M28.6 8.6C30.6 6.8 34.6 6.2 38 7.2C35 7.4 32.2 8.4 30.2 10.2Z"),
          p("M27.2 12.6C31.6 11.2 37.6 11.4 42 13.6C37.8 13.2 33.2 13.6 29.4 15C28.4 14.4 27.6 13.6 27.2 12.6Z", lo),
        ],
      }
    case "slick":
      return {
        back: [],
        mid: [],
        front: [
          p(
            "M17.3 29C16.2 21 17.4 14.4 22 10.8C25.4 8.6 28.8 8 32 8C35.2 8 38.6 8.6 42 10.8C46.6 14.4 47.8 21 46.7 29L45.5 29C45.4 25.4 45 22.6 43.6 20.4C40.4 18.4 36.4 17.6 32 17.6C27.6 17.6 23.6 18.4 20.4 20.4C19 22.6 18.6 25.4 18.5 29Z",
            h,
          ),
          shine("M23 14.2C26.4 11.6 30.6 10.6 35 10.8C31 11.6 27.2 13 24.4 15.6Z"),
          shine("M30.6 14.2C33.8 13.2 37.6 13.4 40.8 14.8C37.4 14.6 34 14.8 31.2 15.6Z"),
          p("M21.4 19.4C24.6 17.6 28.4 16.8 32 16.8C35.6 16.8 39.4 17.6 42.6 19.4L43.6 20.4C40.4 18.4 36.4 17.6 32 17.6C27.6 17.6 23.6 18.4 20.4 20.4Z", lo),
        ],
      }
    case "curly": {
      const bumps: SvgNode[] = []
      const ring = [
        [18.4, 24.4, 2.6],
        [18.2, 19.6, 3],
        [20.4, 15, 3.2],
        [24.2, 11.4, 3.4],
        [29, 9.4, 3.4],
        [34.4, 9.2, 3.4],
        [39.4, 10.8, 3.4],
        [43.4, 14.4, 3.2],
        [45.8, 19.2, 3],
        [45.8, 24.4, 2.6],
      ]
      for (const [cx, cy, r] of ring) bumps.push(circle(cx, cy, r, h))
      const fringe = [
        [21.6, 20.2, 2.4],
        [25.6, 19.4, 2.5],
        [29.8, 19, 2.5],
        [34.2, 19, 2.5],
        [38.4, 19.4, 2.5],
        [42.4, 20.2, 2.4],
      ]
      for (const [cx, cy, r] of fringe) bumps.push(circle(cx, cy, r, h))
      const curls = [
        [24.6, 13.2],
        [30.8, 11.4],
        [37, 12.2],
        [27.6, 17.2],
        [34, 16.6],
        [40.4, 16.8],
        [21.4, 17.6],
        [43.4, 21.6],
      ]
      for (const [cx, cy] of curls) bumps.push(circle(cx, cy, 1.3, lo))
      for (const [cx, cy] of [
        [26.4, 11.4],
        [32.6, 10],
        [22.4, 15.2],
      ])
        bumps.push(circle(cx, cy, 1, hi))
      return { back: [], mid: [], front: [p(CROP, h), ...bumps] }
    }
    case "afro": {
      const blob: SvgNode[] = [ellipse(32, 21, 19.6, 16.6, h)]
      for (let i = 0; i < 16; i++) {
        const a = Math.PI * (0.88 + (i / 15) * 1.24)
        blob.push(circle(n(32 + Math.cos(a) * 18.6), n(21 + Math.sin(a) * 15.6), 3.6, h))
      }
      const texture = [
        [20, 12.6],
        [26.6, 7.6],
        [36.8, 7.4],
        [44, 12],
        [15.4, 21],
        [48.6, 21],
        [41.4, 9.4],
      ].map(([cx, cy]) => circle(cx, cy, 1.4, lo))
      return {
        back: [...blob, ...texture, circle(23.4, 9.4, 1.2, hi), circle(30.4, 6.6, 1.1, hi)],
        mid: [],
        front: [
          p(
            "M17.6 29C16.8 21 18 14.6 22.4 11.2C25.6 9.2 28.8 8.6 32 8.6C35.2 8.6 38.4 9.2 41.6 11.2C46 14.6 47.2 21 46.4 29L45.4 29C45.2 25.6 44.6 23 43.4 21.2C40 19.6 36 19.2 32 19.2C28 19.2 24 19.6 20.6 21.2C19.4 23 18.8 25.6 18.6 29Z",
            h,
          ),
          ...[22.4, 26.4, 30.4, 34.4, 38.4, 42.2].map((cx, i) => circle(cx, i === 0 || i === 5 ? 20.4 : 19.6, 1.9, h)),
        ],
      }
    }
    case "locs": {
      const strand = (x0: number, y0: number, len: number) => p(rr(x0, y0, 3, len, 1.5), h)
      const seg = (x0: number, y0: number, len: number) => [strand(x0, y0, len), p(rr(x0 + 0.6, y0 + 3, 1.8, 0.7, 0.35), lo), p(rr(x0 + 0.6, y0 + 7.4, 1.8, 0.7, 0.35), lo)]
      return {
        back: [p("M14.6 26C14.6 14 22 8 32 8C42 8 49.4 14 49.4 26L49.4 44C49.4 48 46 50 42 50L22 50C18 50 14.6 48 14.6 44Z", lo)],
        mid: [...seg(13.4, 23, 22), ...seg(16.6, 27, 20), ...seg(44.4, 27, 20), ...seg(47.6, 23, 22)],
        front: [
          p(CROP, h),
          ...[19.6, 23.8, 28, 32.2, 36.4, 40.6].map((cx) => p(rr(cx - 1.5, 13.6, 3, 8, 1.5), h)),
          ...[21.6, 25.8, 30, 34.2, 38.4, 42.6].map((cx) => p(rr(cx - 1.5, 10.4, 3, 7.4, 1.5), h)),
          ...[21.6, 30, 38.4].map((cx) => p(rr(cx - 0.9, 13.6, 1.8, 0.7, 0.35), lo)),
          ...[23.8, 32.2, 40.6].map((cx) => p(rr(cx - 0.9, 17.4, 1.8, 0.7, 0.35), lo)),
        ],
        coversEars: true,
      }
    }
    case "wavy":
      return {
        back: [p("M15 26C15 15 22 8.6 32 8.6C42 8.6 49 15 49 26L49 42L15 42Z", lo)],
        mid: [
          p("M18.2 22C15 26 14.2 31 14.6 36C15 40 14.2 42.4 13 44.4C16 45.6 19.4 45 21 43C20 40 20.6 36.6 20 33C19.6 29 19.6 25.4 21 22Z", h),
          p("M45.8 22C49 26 49.8 31 49.4 36C49 40 49.8 42.4 51 44.4C48 45.6 44.6 45 43 43C44 40 43.4 36.6 44 33C44.4 29 44.4 25.4 43 22Z", h),
        ],
        front: [
          p(
            "M16.4 30C15.4 21 17.6 13.4 23 10.2C26 8.4 29 7.8 32 7.8C35 7.8 38.2 8.4 41.2 10.2C46.6 13.4 48.6 21 47.6 30C46.6 27 45.8 24.4 44.4 22.4C42 20 38.2 17.6 33.6 17C30.6 18.8 27.2 20.8 23.4 21.6C21.2 22.2 19.6 23.6 18.6 25.6C17.8 27 17 28.6 16.4 30Z",
            h,
          ),
          shine("M25 12.4C28.6 10.2 33.4 9.8 37.6 10.8C33.2 11.2 29.2 12.4 26.2 14.6Z"),
          p("M33.6 17C37.6 17.4 41.4 19.2 44.4 22.4C41 20.6 37.6 19.6 34 19.4C33.6 18.6 33.4 17.8 33.6 17Z", lo),
        ],
        coversEars: true,
      }
    case "long":
      return {
        back: [p("M14.6 26C14.6 14.4 22 8.4 32 8.4C42 8.4 49.4 14.4 49.4 26L49.4 56L14.6 56Z", lo)],
        mid: [
          p("M17.8 21C15 25 14.4 31 14.4 38C14.4 46 13.4 52 11.4 58C15.4 59.6 19.4 59.4 22.6 57.6C21.4 51 21.2 44 20.8 37C20.4 30 20.2 25 21.6 21Z", h),
          p("M46.2 21C49 25 49.6 31 49.6 38C49.6 46 50.6 52 52.6 58C48.6 59.6 44.6 59.4 41.4 57.6C42.6 51 42.8 44 43.2 37C43.6 30 43.8 25 42.4 21Z", h),
          p("M16.2 40C16.2 47 15.6 52 14.4 56.4C15.4 56.8 16.6 57 17.6 56.8C18.2 51.6 18.2 46 17.8 40Z", hi),
        ],
        front: [
          p(
            "M16.6 31C15.6 21 17.8 13.6 23 10.4C26 8.6 29 8 32 8C35 8 38 8.6 41 10.4C46.2 13.6 48.4 21 47.4 31C46.6 27 45.4 23.6 43.4 21.2C40 17.8 35.6 15.4 32.6 12.8C29.6 15.4 25.2 18 21.4 20.6C19.4 22.6 17.6 26.4 16.6 31Z",
            h,
          ),
          p("M32.6 12.8C35.6 15.4 40 17.8 43.4 21.2C40 19.2 36.2 17.2 33 14.8C32.2 14.2 32.2 13.4 32.6 12.8Z", lo),
          shine("M24.4 13C27 11 30 10.2 32.8 10.2C30 11.2 27.6 12.6 25.6 14.6Z"),
        ],
        coversEars: true,
      }
    case "bun":
      return {
        back: [circle(32, 7.4, 5.4, h), p("M28.6 5C30 3.6 32.6 3.2 34.6 4C32.8 4.2 31 4.8 29.6 6Z", hi)],
        mid: [],
        front: [p(SLEEK, h), p(rr(28.2, 10, 7.6, 1.6, 0.8), lo), shine("M22.8 13.6C25.6 11.6 29 10.8 32.4 10.9C29.2 11.6 26.4 12.8 24.2 14.8Z")],
      }
    case "ponytail":
      return {
        back: [p("M41.6 13.4C47.6 14.2 51.2 19 51 25.4C50.8 32 48.2 37.4 49.4 44.6C47 45.2 44.4 42.6 43.6 38.6C42.8 34.4 44.8 29.6 44.6 24.6C44.4 20.8 43 17.6 41 15.6Z", h)],
        mid: [],
        front: [p(SLEEK, h), p(rr(42.2, 12.6, 3, 3.4, 1.2), lo), shine("M22.8 13.6C25.6 11.6 29 10.8 32.4 10.9C29.2 11.6 26.4 12.8 24.2 14.8Z")],
      }
    case "bald":
      return { back: [], mid: [], front: [ellipse(25.6, 15.4, 3.6, 1.8, mix(x.skin, "#ffffff", 0.32), { transform: "rotate(-24 25.6 15.4)" })] }
    case "cap":
      return {
        back: [],
        mid: [],
        front: [
          p("M17.4 28.4L17.2 22L19.4 22L19.2 28.4Z", h),
          p("M46.6 28.4L46.8 22L44.6 22L44.8 28.4Z", h),
          p("M16.6 23.4C16.2 13.6 23 7.8 32 7.8C41 7.8 47.8 13.6 47.4 23.4Z", x.hat),
          p("M22 11.6C24.6 10 27.2 9.2 29.6 8.8C27.2 11.8 26.2 16 26 22.8L24.4 22.8C24.4 17.6 23.2 13.6 22 11.6Z", x.hatHi),
          circle(32, 8.6, 1.3, x.hatLo),
          p("M16 22.8C22 21.2 42 21.2 48 22.8C48.6 24.6 45.6 26.2 32 26.2C18.4 26.2 15.4 24.6 16 22.8Z", x.hatLo),
          p("M17.6 23.2C23 22.2 41 22.2 46.4 23.2C40 22.8 24 22.8 17.6 23.2Z", x.hatHi),
        ],
      }
    case "beanie":
      return {
        back: [],
        mid: [],
        front: [
          p("M17.4 28.4L17.2 22L19.4 22L19.2 28.4Z", h),
          p("M46.6 28.4L46.8 22L44.6 22L44.8 28.4Z", h),
          p("M16.8 21C16.2 11.4 23 5.6 32 5.6C41 5.6 47.8 11.4 47.2 21Z", x.hat),
          p("M22.6 9.6C25.4 7.8 28.6 7 31.4 7C28.4 8.4 26 10.6 24.4 13.4Z", x.hatHi),
          p(rr(15.4, 17.6, 33.2, 6.6, 3), x.hatLo),
          ...[19.4, 23.6, 27.8, 32, 36.2, 40.4, 44.6].map((cx) => p(rr(cx - 0.5, 18.8, 1, 4.2, 0.5), mix(x.hatLo, DARK, 0.18))),
        ],
      }
    case "turban":
      return {
        back: [],
        mid: [],
        front: [
          p("M15.6 25C14.4 12.4 22 5 32 5C42 5 49.6 12.4 48.4 25C43.6 22 38 21.2 32 23.6C26 21.2 20.4 22 15.6 25Z", x.hat),
          p("M17 22.6C18.6 14.6 24.6 9.4 33 8.6C39.8 8 44.6 10.6 47 13.8C41.4 11.6 34.6 12.2 28.6 15C24 17.2 20 19.8 17 22.6Z", x.hatLo),
          p("M47.2 21.6C45.8 15.8 40.6 12.6 34.4 12.6C29.4 12.6 25.4 14.8 22.6 18C27 16.8 32.6 17.4 37.6 19.4C41.4 20.8 44.6 21.6 47.2 21.6Z", x.hatHi),
          p("M32 23.6C29.2 20.6 30.2 16.4 32.6 14.2C33.4 17 34 20.6 32 23.6Z", x.hatLo),
        ],
      }
    case "hijab": {
      const outer =
        "M32 6.8C43.4 6.8 50.2 14.6 50.2 26.6C50.2 35.2 48.4 41.6 45.8 46.6C51.4 48.6 54.6 52.4 53.6 57.4C46 61.6 18 61.6 10.4 57.4C9.4 52.4 12.6 48.6 18.2 46.6C15.6 41.6 13.8 35.2 13.8 26.6C13.8 14.6 20.6 6.8 32 6.8Z"
      const hole = "M32 16.4C39.8 16.4 44.4 22 44.4 29.6C44.4 38.6 39.4 46.2 32 46.2C24.6 46.2 19.6 38.6 19.6 29.6C19.6 22 24.2 16.4 32 16.4Z"
      return {
        back: [],
        mid: [],
        front: [
          p(outer + hole, x.hat, EO),
          p("M19.6 29.6C19.6 22 24.2 16.4 32 16.4C39.8 16.4 44.4 22 44.4 29.6C43.6 23.6 39 18.4 32 18.4C25 18.4 20.4 23.6 19.6 29.6Z", x.hatLo),
          p("M18.2 46.6C22 51.2 27 53 32 53C37 53 42 51.2 45.8 46.6C47.4 47.2 48.6 47.8 49.6 48.6C45.4 53.4 39 55.6 32 55.6C25 55.6 18.6 53.4 14.4 48.6C15.4 47.8 16.6 47.2 18.2 46.6Z", x.hatLo),
          p("M17.6 14.6C20.6 10 25.4 8 30.4 7.8C25.8 9.4 22.2 12.2 19.8 16.4Z", x.hatHi),
        ],
        coversEars: true,
      }
    }
    case "headwrap":
      return {
        back: [ellipse(27.4, 6.4, 4.6, 3, x.hat, { transform: "rotate(-24 27.4 6.4)" }), ellipse(36.6, 6.4, 4.6, 3, x.hat, { transform: "rotate(24 36.6 6.4)" })],
        mid: [],
        front: [
          p("M16.4 25C15.2 13.4 22 6.4 32 6.4C42 6.4 48.8 13.4 47.6 25C42.4 21.4 37.4 20.2 32 20.2C26.6 20.2 21.6 21.4 16.4 25Z", x.hat),
          p("M16.4 25C21.6 21.4 26.6 20.2 32 20.2C37.4 20.2 42.4 21.4 47.6 25L47.8 22.6C42.6 19 37.4 17.8 32 17.8C26.6 17.8 21.4 19 16.2 22.6Z", x.hatLo),
          p("M20.8 12.2C24.6 9.2 29 8.4 33.4 8.8C29.6 9.8 25.8 11.8 22.8 15Z", x.hatHi),
          p("M24 12.6C28 10.6 36 10.6 40 12.6C36.4 12 34 12.6 32 14C30 12.6 27.6 12 24 12.6Z", x.hatLo),
          circle(32, 9.6, 2.6, x.hatLo),
          circle(31.4, 9, 1, x.hatHi),
        ],
      }
  }
}

// ----- face features --------------------------------------------------------------------------

const EYE_L = 26.4
const EYE_R = 37.6
const EYE_Y = 30.6

function eyes(id: EyesId, x: Ctx): SvgNode[] {
  const white = "#ffffff"
  const dot = (cx: number) => [circle(cx, EYE_Y, 1.6, INK)]
  const bright = (cx: number) => [circle(cx, EYE_Y, 1.8, INK), circle(cx + 0.6, EYE_Y - 0.7, 0.6, white)]
  const smile = (cx: number) => [p(`M${cx - 2.2} ${EYE_Y + 0.8}Q${cx} ${EYE_Y - 2.6} ${cx + 2.2} ${EYE_Y + 0.8}Q${cx} ${EYE_Y - 1} ${cx - 2.2} ${EYE_Y + 0.8}Z`, INK)]
  switch (id) {
    case "dot":
      return [...dot(EYE_L), ...dot(EYE_R)]
    case "bright":
      return [...bright(EYE_L), ...bright(EYE_R)]
    case "oval":
      return [EYE_L, EYE_R].flatMap((cx) => [ellipse(cx, EYE_Y, 1.35, 2.1, INK), circle(cx + 0.45, EYE_Y - 0.9, 0.45, white)])
    case "wide":
      return [EYE_L, EYE_R].flatMap((cx) => [
        ellipse(cx, EYE_Y, 2.7, 2.1, white),
        circle(cx + 0.3, EYE_Y + 0.1, 1.45, INK),
        circle(cx + 0.8, EYE_Y - 0.5, 0.45, white),
        p(`M${cx - 2.8} ${EYE_Y - 0.4}Q${cx} ${EYE_Y - 3.2} ${cx + 2.8} ${EYE_Y - 0.4}Q${cx} ${EYE_Y - 2.4} ${cx - 2.8} ${EYE_Y - 0.4}Z`, x.skinShade),
      ])
    case "smile":
      return [...smile(EYE_L), ...smile(EYE_R)]
    case "wink":
      return [...bright(EYE_L), ...smile(EYE_R)]
    case "sleepy":
      return [EYE_L, EYE_R].flatMap((cx) => [
        p(`M${cx - 2.1} ${EYE_Y - 0.3}H${cx + 2.1}C${cx + 2.1} ${EYE_Y + 2.1} ${cx - 2.1} ${EYE_Y + 2.1} ${cx - 2.1} ${EYE_Y - 0.3}Z`, INK),
        p(rr(cx - 2.5, EYE_Y - 0.9, 5, 0.9, 0.45), x.skinDeep),
      ])
    case "narrow":
      return [EYE_L, EYE_R].map((cx) => p(rr(cx - 1.9, EYE_Y - 0.6, 3.8, 1.3, 0.65), INK))
  }
}

function brows(id: BrowsId, x: Ctx): SvgNode[] {
  const c = x.brow
  // Drawn for the left brow, then mirrored.
  let d: string
  switch (id) {
    case "natural":
      d = "M23 26.6Q26 24.2 29.4 25.6L29.3 26.8Q26.2 25.8 23.2 27.6Q22.6 27.2 23 26.6Z"
      break
    case "flat":
      d = rr(23.2, 25.4, 6, 1.3, 0.65)
      break
    case "thick":
      d = "M22.8 26.8Q25.6 23.6 29.6 24.8L29.6 26.8Q26.2 25.8 23.4 27.8Q22.4 27.6 22.8 26.8Z"
      break
    case "arched":
      d = "M23 26.4Q25 23 29.2 24.6L29.1 25.6Q25.6 24.6 23.6 27Q22.8 27 23 26.4Z"
      break
    case "focused":
      d = "M22.8 25.2Q23 24.6 23.6 24.7L29.6 26.2L29.4 27.6L23.2 26.2Q22.7 25.9 22.8 25.2Z"
      break
    case "thin":
      d = "M23.2 26.4Q26 24.6 29.2 25.6L29.1 26.3Q26.2 25.6 23.4 27Q23 26.8 23.2 26.4Z"
      break
  }
  return both([p(d, c)])
}

function nose(id: NoseId, x: Ctx): SvgNode[] {
  const s = x.skinShade
  const deep = x.skinDeep
  switch (id) {
    case "soft":
      return [p("M30.2 35.2Q32 37.4 33.8 35.2Q32 36.4 30.2 35.2Z", deep)]
    case "button":
      return [ellipse(32, 35, 2, 1.5, s), ellipse(31.4, 34.5, 0.7, 0.45, mix(x.skin, "#ffffff", 0.35))]
    case "straight":
      return [p("M32.6 29.4L34 35.2Q33 36.8 30.6 36Q32.6 35.6 32.8 34.6Z", s), p("M30.6 36Q32 36.6 33.6 35.6Q32.4 36.9 30.6 36Z", deep)]
    case "wide":
      return [p("M28.8 35.2Q29.6 37.2 32 37.2Q34.4 37.2 35.2 35.2Q34.6 36.2 32 36.2Q29.4 36.2 28.8 35.2Z", deep), ellipse(30.3, 35.4, 0.7, 0.45, deep), ellipse(33.7, 35.4, 0.7, 0.45, deep)]
    case "pointed":
      return [p("M32.2 30L34.4 35.6Q33.2 36.4 31.2 36.2Q33 35.4 32.4 33Z", s)]
    case "rounded":
      return [p("M29.6 35Q29.6 32.4 32 32.4Q34.4 32.4 34.4 35Q34.4 36.8 32 36.8Q29.6 36.8 29.6 35Z", s), ellipse(32, 36.2, 1.6, 0.5, deep)]
  }
}

function mouth(id: MouthId, x: Ctx): SvgNode[] {
  const m = "#6e2d2a"
  const teeth = "#ffffff"
  const tongue = "#e27d78"
  const lip = mix(x.skin, "#b85150", 0.42)
  switch (id) {
    case "smile":
      return [p("M28.4 39.4Q32 40 35.6 39.4Q35.2 43.4 32 43.4Q28.8 43.4 28.4 39.4Z", m), p("M29 39.6Q32 40.1 35 39.6L34.8 40.6Q32 41 29.2 40.6Z", teeth)]
    case "grin":
      return [
        p("M27.4 39Q32 40 36.6 39Q36 43.2 32 43.2Q28 43.2 27.4 39Z", m),
        p("M28 39.2Q32 40.1 36 39.2L35.8 40.6Q32 41.1 28.2 40.6Z", teeth),
        p("M29.6 42.4Q32 41.4 34.4 42.4Q33.4 43.2 32 43.2Q30.6 43.2 29.6 42.4Z", tongue),
      ]
    case "soft":
      return [p("M28.8 39.4Q32 42.6 35.2 39.4Q35.4 39.4 35.4 39.8Q32 44 28.6 39.8Q28.6 39.4 28.8 39.4Z", m)]
    case "smirk":
      return [p("M29.2 40.6Q32.6 41.6 35.4 38.8Q35.8 38.9 35.7 39.4Q33 43 29.1 41.4Q28.8 40.8 29.2 40.6Z", m)]
    case "calm":
      return [
        p("M28.6 40.2Q30.4 39 32 39.6Q33.6 39 35.4 40.2Q32 42.8 28.6 40.2Z", lip),
        p("M28.6 40.2Q32 40.9 35.4 40.2Q32 41.5 28.6 40.2Z", mix(lip, DARK, 0.3)),
      ]
    case "neutral":
      return [p(rr(29.2, 39.8, 5.6, 1.1, 0.55), m)]
    case "serious":
      return [p("M30 40.6Q32 39.6 34 40.6Q34.2 41.2 33.6 41.1Q32 40.6 30.4 41.1Q29.8 41.2 30 40.6Z", m)]
    case "open":
      return [ellipse(32, 40.8, 1.7, 2.1, m), ellipse(32, 41.9, 1.1, 0.8, tongue)]
    case "laugh":
      return [
        p("M27.6 38.8Q32 39.6 36.4 38.8Q36.2 44.6 32 44.6Q27.8 44.6 27.6 38.8Z", m),
        p("M28.2 39Q32 39.7 35.8 39L35.6 40.4Q32 40.9 28.4 40.4Z", teeth),
        p("M29.4 43.4Q32 41.6 34.6 43.4Q33.6 44.6 32 44.6Q30.4 44.6 29.4 43.4Z", tongue),
      ]
    case "tongue":
      return [
        p("M30.6 40.8Q31 43.6 32.6 43.6Q34.2 43.6 34.2 40.8Z", tongue),
        p("M32.4 41Q32.5 42.4 32.6 43Q32.2 42.2 32.4 41Z", mix(tongue, DARK, 0.25)),
        p("M28.8 39.4Q32 42.2 35.2 39.4Q35.4 39.4 35.4 39.8Q32 43.4 28.6 39.8Q28.6 39.4 28.8 39.4Z", m),
      ]
  }
}

// ----- facial hair ----------------------------------------------------------------------------

function beardPath(s: Shape, drop: number, cheek: number): string {
  const { c, j, k } = s
  const b = s.b + drop
  const R = (dx: number) => n(32 + dx)
  const L = (dx: number) => n(32 - dx)
  const side = sideAt(s) + 0.3
  return [
    `M${R(side)} 27.4`,
    `C${R(c + 0.5)} 30 ${R(c + 0.4)} 31 ${R(c + 0.4)} 32.4`,
    `C${R(c + 0.4)} 37.4 ${R(j + 0.6)} ${n(b - 1.4)} ${R(k + 0.6)} ${n(b - 0.5)}`,
    `Q32 ${n(b + 0.6)} ${L(k + 0.6)} ${n(b - 0.5)}`,
    `C${L(j + 0.6)} ${n(b - 1.4)} ${L(c + 0.4)} 37.4 ${L(c + 0.4)} 32.4`,
    `C${L(c + 0.4)} 31 ${L(c + 0.5)} 30 ${L(side)} 27.4`,
    `L${L(side - 2)} 27.4`,
    `C${L(side - cheek)} 33.4 ${L(10.4)} 36.2 29 37`,
    `Q32 35.8 35 37`,
    `C${R(10.4)} 36.2 ${R(side - cheek)} 33.4 ${R(side - 2)} 27.4Z`,
  ].join("")
}

const MOUSTACHE = "M27.8 39Q29.2 36.6 32 37.4Q34.8 36.6 36.2 39Q34.4 38.4 32 38.9Q29.6 38.4 27.8 39Z"

function facialHair(id: FacialHairId, x: Ctx): { under: SvgNode[]; over: SvgNode[] } {
  const h = x.hair
  const s = x.s
  switch (id) {
    case "none":
      return { under: [], over: [] }
    case "stubble":
      return { under: [p(beardPath(s, 0.2, 3.4), x.brow, { opacity: 0.2 })], over: [] }
    case "moustache":
      return { under: [], over: [p(MOUSTACHE, h)] }
    case "handlebar":
      return {
        under: [],
        over: [p("M26.6 37.6Q27.4 39.4 28.8 38.8Q30 37 32 37.6Q34 37 35.2 38.8Q36.6 39.4 37.4 37.6Q37.4 39.8 35.4 40Q33.6 39 32 39.2Q30.4 39 28.6 40Q26.6 39.8 26.6 37.6Z", h)],
      }
    case "goatee":
      return {
        under: [p(`M28.8 41.4Q32 42.6 35.2 41.4Q35.4 ${n(s.b + 0.2)} 32 ${n(s.b + 1.2)}Q28.6 ${n(s.b + 0.2)} 28.8 41.4Z`, h)],
        over: [p(MOUSTACHE, h)],
      }
    case "chin-strap": {
      const { c, j, k } = s
      const b = s.b + 0.6
      const side = sideAt(s) + 0.3
      const R = (dx: number) => n(32 + dx)
      const L = (dx: number) => n(32 - dx)
      const strap = [
        `M${R(side)} 27.4C${R(c + 0.5)} 30 ${R(c + 0.4)} 31 ${R(c + 0.4)} 32.4`,
        `C${R(c + 0.4)} 37.4 ${R(j + 0.6)} ${n(b - 1.4)} ${R(k + 0.6)} ${n(b - 0.5)}`,
        `Q32 ${n(b + 0.6)} ${L(k + 0.6)} ${n(b - 0.5)}`,
        `C${L(j + 0.6)} ${n(b - 1.4)} ${L(c + 0.4)} 37.4 ${L(c + 0.4)} 32.4`,
        `C${L(c + 0.4)} 31 ${L(c + 0.5)} 30 ${L(side)} 27.4`,
        `L${L(side - 1.6)} 27.4C${L(c - 1.4)} 33 ${L(j - 1.6)} ${n(b - 3.4)} ${L(k - 0.4)} ${n(b - 2.4)}`,
        `Q32 ${n(b - 1.4)} ${R(k - 0.4)} ${n(b - 2.4)}C${R(j - 1.6)} ${n(b - 3.4)} ${R(c - 1.4)} 33 ${R(side - 1.6)} 27.4Z`,
      ].join("")
      return { under: [p(strap, h)], over: [] }
    }
    case "short-beard":
      return { under: [p(beardPath(s, 1.4, 2.4), h)], over: [p(MOUSTACHE, h)] }
    case "full-beard":
      return {
        under: [p(beardPath(s, 3.2, 1.8), h)],
        over: [p(MOUSTACHE, h)],
      }
    case "long-beard":
      return {
        under: [
          p(beardPath(s, 3.2, 1.8), h),
          p(`M${n(32 - s.k - 3)} ${n(s.b)}Q${n(32 - s.k)} ${n(s.b + 8)} 32 ${n(s.b + 9)}Q${n(32 + s.k)} ${n(s.b + 8)} ${n(32 + s.k + 3)} ${n(s.b)}Z`, h),
          p(`M30.6 ${n(s.b + 2)}Q31.4 ${n(s.b + 6)} 32 ${n(s.b + 7.4)}Q31.2 ${n(s.b + 4)} 30.6 ${n(s.b + 2)}Z`, x.hairLo),
        ],
        over: [p(MOUSTACHE, h)],
      }
  }
}

// ----- glasses --------------------------------------------------------------------------------

function glasses(id: GlassesId, x: Ctx): SvgNode[] {
  if (id === "none") return []
  const dark = "#25201d"
  const gold = "#c49a52"
  const side = sideAt(x.s)
  const arms = (y: number, c: string, t = 0.8) => [p(rr(32 - side - 0.2, y, side - 9, t, t / 2), c), p(rr(32 + 9.2, y, side - 9, t, t / 2), c)]
  const lens = "#ffffff"
  switch (id) {
    case "round":
      return [
        ...arms(29.4, dark),
        circle(EYE_L, EYE_Y, 3.6, lens, { opacity: 0.22 }),
        circle(EYE_R, EYE_Y, 3.6, lens, { opacity: 0.22 }),
        p(ep(EYE_L, EYE_Y, 4.2, 4.2) + ep(EYE_L, EYE_Y, 3.4, 3.4) + ep(EYE_R, EYE_Y, 4.2, 4.2) + ep(EYE_R, EYE_Y, 3.4, 3.4), dark, EO),
        p("M29.8 29.6Q32 28.4 34.2 29.6L34.2 30.4Q32 29.4 29.8 30.4Z", dark),
      ]
    case "square":
      return [
        ...arms(28.8, dark, 1),
        p(rr(EYE_L - 4.4, EYE_Y - 3.2, 8.8, 6.2, 1.6), lens, { opacity: 0.22 }),
        p(rr(EYE_R - 4.4, EYE_Y - 3.2, 8.8, 6.2, 1.6), lens, { opacity: 0.22 }),
        p(
          rr(EYE_L - 5, EYE_Y - 3.8, 10, 7.4, 2.2) + rr(EYE_L - 4.1, EYE_Y - 2.9, 8.2, 5.6, 1.4) + rr(EYE_R - 5, EYE_Y - 3.8, 10, 7.4, 2.2) + rr(EYE_R - 4.1, EYE_Y - 2.9, 8.2, 5.6, 1.4),
          dark,
          EO,
        ),
        p(rr(31, 28.6, 2, 1, 0.5), dark),
      ]
    case "browline":
      return [
        ...arms(28.2, dark, 1),
        p(rr(EYE_L - 4.5, EYE_Y - 3.6, 9, 6.6, 2.4) + rr(EYE_L - 3.9, EYE_Y - 3, 7.8, 5.4, 1.8) + rr(EYE_R - 4.5, EYE_Y - 3.6, 9, 6.6, 2.4) + rr(EYE_R - 3.9, EYE_Y - 3, 7.8, 5.4, 1.8), gold, EO),
        p(`M${EYE_L - 4.8} ${EYE_Y - 3.9}H${EYE_L + 4.8}Q${EYE_L + 4.9} ${EYE_Y - 1.4} ${EYE_L + 3.6} ${EYE_Y - 1.6}Q${EYE_L} ${EYE_Y - 2.4} ${EYE_L - 3.6} ${EYE_Y - 1.6}Q${EYE_L - 4.9} ${EYE_Y - 1.4} ${EYE_L - 4.8} ${EYE_Y - 3.9}Z`, dark),
        p(`M${EYE_R - 4.8} ${EYE_Y - 3.9}H${EYE_R + 4.8}Q${EYE_R + 4.9} ${EYE_Y - 1.4} ${EYE_R + 3.6} ${EYE_Y - 1.6}Q${EYE_R} ${EYE_Y - 2.4} ${EYE_R - 3.6} ${EYE_Y - 1.6}Q${EYE_R - 4.9} ${EYE_Y - 1.4} ${EYE_R - 4.8} ${EYE_Y - 3.9}Z`, dark),
        p(rr(31, 27.6, 2, 1, 0.5), dark),
      ]
    case "wire":
      return [
        ...arms(29.6, gold, 0.55),
        p(ep(EYE_L, EYE_Y, 3.7, 3.4) + ep(EYE_L, EYE_Y, 3.2, 2.9) + ep(EYE_R, EYE_Y, 3.7, 3.4) + ep(EYE_R, EYE_Y, 3.2, 2.9), gold, EO),
        p("M30.2 29.8Q32 28.8 33.8 29.8L33.8 30.3Q32 29.4 30.2 30.3Z", gold),
      ]
    case "aviator": {
      const drop = (cx: number, dir: 1 | -1) =>
        `M${cx - 4.6 * dir} ${EYE_Y - 3}H${cx + 4.4 * dir}Q${cx + 5 * dir} ${EYE_Y + 3.6} ${cx + 1 * dir} ${EYE_Y + 3.6}Q${cx - 4.4 * dir} ${EYE_Y + 3.8} ${cx - 4.6 * dir} ${EYE_Y - 3}Z`
      return [
        ...arms(28.4, gold, 0.6),
        p(drop(EYE_L, -1), "#5d6b73", { opacity: 0.85 }),
        p(drop(EYE_R, 1), "#5d6b73", { opacity: 0.85 }),
        p(`M${EYE_L - 3} ${EYE_Y - 2}L${EYE_L - 1.4} ${EYE_Y - 2}L${EYE_L - 3.2} ${EYE_Y + 1}Z`, "#ffffff", { opacity: 0.35 }),
        p(`M${EYE_R + 1} ${EYE_Y - 2}L${EYE_R + 2.6} ${EYE_Y - 2}L${EYE_R + 0.8} ${EYE_Y + 1}Z`, "#ffffff", { opacity: 0.35 }),
        p(rr(EYE_L - 4.8, EYE_Y - 3.6, 21.2, 0.8, 0.4), gold),
        p("M30 29.2Q32 28.2 34 29.2L34 29.8Q32 29 30 29.8Z", gold),
      ]
    }
    case "sunglasses":
      return [
        ...arms(28.6, dark, 1),
        p(rr(EYE_L - 4.8, EYE_Y - 3.4, 9.6, 6.4, 2.4), "#1c1a1a"),
        p(rr(EYE_R - 4.8, EYE_Y - 3.4, 9.6, 6.4, 2.4), "#1c1a1a"),
        p(rr(30.6, 28.2, 2.8, 1.2, 0.6), "#1c1a1a"),
        p(`M${EYE_L - 3.2} ${EYE_Y - 1.8}L${EYE_L - 1.2} ${EYE_Y - 1.8}L${EYE_L - 2.6} ${EYE_Y + 0.8}Z`, "#ffffff", { opacity: 0.3 }),
        p(`M${EYE_R - 3.2} ${EYE_Y - 1.8}L${EYE_R - 1.2} ${EYE_Y - 1.8}L${EYE_R - 2.6} ${EYE_Y + 0.8}Z`, "#ffffff", { opacity: 0.3 }),
      ]
  }
}

// ----- tops -----------------------------------------------------------------------------------

// Shoulders: from the left edge up to the neck's base at (26.4, 48), the neckline, then down the
// right side. `neck` runs from (26.4, 48) to (37.6, 48).
const torso = (neck: string) =>
  `M2 64L2 60.6C2 54.6 7 51.6 14.6 50.2L26.4 48${neck}L49.4 50.2C57 51.6 62 54.6 62 60.6L62 64Z`

function top(id: TopId, x: Ctx): SvgNode[] {
  const { top: c, topHi: hi, topLo: lo } = x
  const white = "#f6f4ef"
  const shirtLo = "#dcd8cf"
  const arms = [p("M14.6 50.2C9.6 51.4 6 54 4.6 58.6L5.2 64L2 64L2 60.6C2 54.6 7 51.6 14.6 50.2Z", lo), p("M49.4 50.2C54.4 51.4 58 54 59.4 58.6L58.8 64L62 64L62 60.6C62 54.6 57 51.6 49.4 50.2Z", lo)]
  switch (id) {
    case "crew":
      return [p(torso("C27.4 53 36.6 53 37.6 48"), c), ...arms, p("M26.4 48C27.4 53 36.6 53 37.6 48L39 48.4C38 55 26 55 25 48.4Z", lo)]
    case "v-neck":
      return [p(torso("L32 56.4L37.6 48"), c), ...arms, p("M26.4 48L32 56.4L37.6 48L39 48.4L32 58.4L25 48.4Z", lo)]
    case "hoodie":
      return [
        p(torso("C27.4 53 36.6 53 37.6 48"), c),
        ...arms,
        p("M17.6 51.4C17 46.6 22.4 45 26.6 47.4L27.6 50.4C29 54.4 35 54.4 36.4 50.4L37.4 47.4C41.6 45 47 46.6 46.4 51.4C44.2 55.6 38.6 57.6 32 57.6C25.4 57.6 19.8 55.6 17.6 51.4Z", lo),
        p("M27.6 50.4C29 54.4 35 54.4 36.4 50.4L36.8 51.6C35 56.2 29 56.2 27.2 51.6Z", mix(lo, DARK, 0.2)),
        p(rr(28.6, 56, 1.2, 6, 0.6), hi),
        p(rr(34.2, 56, 1.2, 6, 0.6), hi),
      ]
    case "shirt":
      return [
        p(torso("L32 55L37.6 48"), c),
        ...arms,
        p("M25.4 46.6L32 55L28.4 57L24.2 50.8Z", hi),
        p("M38.6 46.6L32 55L35.6 57L39.8 50.8Z", hi),
        p(rr(31.6, 55.4, 0.8, 8.6, 0.4), lo),
        circle(32, 58.6, 0.7, lo),
        circle(32, 62.2, 0.7, lo),
      ]
    case "polo":
      return [
        p(torso("C27.4 51.4 36.6 51.4 37.6 48"), c),
        ...arms,
        p(rr(30.6, 51, 2.8, 7.6, 0.8), lo),
        circle(32, 53.4, 0.6, hi),
        circle(32, 56.4, 0.6, hi),
        p("M25.2 46.8C26.4 49.6 28.6 51.2 31.6 51.6L27.6 55.4L23.6 50.2Z", hi),
        p("M38.8 46.8C37.6 49.6 35.4 51.2 32.4 51.6L36.4 55.4L40.4 50.2Z", hi),
      ]
    case "blazer":
      return [
        p(torso("L32 64L37.6 48"), c),
        ...arms,
        p("M26.4 48L32 54L37.6 48L39.6 49.4L32 64L24.4 49.4Z", white),
        p("M25.8 46.8L32 54L28.8 55.6L24.6 50.4Z", shirtLo),
        p("M38.2 46.8L32 54L35.2 55.6L39.4 50.4Z", shirtLo),
        p("M24.4 49.4L21.6 51.8L24.8 53.2L23 54.6L31 64L32 64Z", lo),
        p("M39.6 49.4L42.4 51.8L39.2 53.2L41 54.6L33 64L32 64Z", lo),
      ]
    case "sweater":
      return [
        p(torso("C27.4 52.6 36.6 52.6 37.6 48"), c),
        ...arms,
        p("M26.4 48C27.4 52.6 36.6 52.6 37.6 48L40 48.6C38.6 56.4 25.4 56.4 24 48.6Z", lo),
        ...[27.4, 30, 32.6 + 0.4, 35.6].map((cx, i) => p(rr(cx - 0.35, i === 0 || i === 3 ? 51.6 : 52.8, 0.7, 2, 0.35), mix(lo, DARK, 0.18))),
      ]
    case "kurta":
      return [
        p(torso("C27.4 50.6 36.6 50.6 37.6 48"), c),
        ...arms,
        p("M26.4 48C27.4 50.6 36.6 50.6 37.6 48L37.8 46.2C36.4 48.4 27.6 48.4 26.2 46.2Z", lo),
        p(rr(30.6, 50.2, 2.8, 13.8, 0.6), lo),
        circle(32, 52.6, 0.6, hi),
        circle(32, 55.6, 0.6, hi),
        circle(32, 58.6, 0.6, hi),
        p("M30.6 50.2C31.2 51 32.8 51 33.4 50.2Z", mix(lo, DARK, 0.2)),
      ]
    case "turtleneck":
      return [
        p(torso("L26.4 42.6C29 44.6 35 44.6 37.6 42.6L37.6 48"), c),
        ...arms,
        p("M25.8 42.2C29 44.6 35 44.6 38.2 42.2L38.6 49.4C35 51.4 29 51.4 25.4 49.4Z", lo),
        ...[28.4, 30.8, 33.2, 35.6].map((cx) => p(rr(cx - 0.3, 44.4, 0.6, 5.2, 0.3), mix(lo, DARK, 0.16))),
      ]
    case "jacket":
      return [
        p(torso("C27.4 52.6 36.6 52.6 37.6 48"), c),
        ...arms,
        p("M25.4 47.4C26.6 53.6 37.4 53.6 38.6 47.4L40.4 48.6C38.6 56.6 25.4 56.6 23.6 48.6Z", lo),
        p(rr(31.5, 54.4, 1, 9.6, 0.5), mix(lo, DARK, 0.25)),
        p(rr(30.8, 54.2, 2.4, 2.4, 0.6), "#c9c4ba"),
      ]
  }
}

// ----- accessories ----------------------------------------------------------------------------

function accessory(id: AccessoryId, x: Ctx, earsHidden: boolean, earX: number): SvgNode[] {
  const gold = "#d6a84e"
  const goldLo = "#b4863a"
  switch (id) {
    case "none":
      return []
    case "studs":
      return earsHidden ? [] : [circle(32 - earX, 34.4, 0.85, gold), circle(32 + earX, 34.4, 0.85, gold)]
    case "hoops":
      return earsHidden ? [] : [p(ep(32 - earX, 36, 1.7, 1.9) + ep(32 - earX, 36, 1.15, 1.35), gold, EO), p(ep(32 + earX, 36, 1.7, 1.9) + ep(32 + earX, 36, 1.15, 1.35), gold, EO)]
    case "earbuds":
      return earsHidden
        ? []
        : [ellipse(32 - earX + 0.4, 31.6, 1.2, 1.3, "#f7f7f5"), p(rr(32 - earX - 0.2, 32, 1, 3.6, 0.5), "#f7f7f5"), ellipse(32 + earX - 0.4, 31.6, 1.2, 1.3, "#f7f7f5"), p(rr(32 + earX - 0.8, 32, 1, 3.6, 0.5), "#f7f7f5")]
    case "headphones": {
      const band = "#2b2b2e"
      const cup = "#3a3a3e"
      return [
        p("M14.2 29.6C14.2 14.6 22 5.6 32 5.6C42 5.6 49.8 14.6 49.8 29.6L47.8 29.6C47.8 16 40.8 7.8 32 7.8C23.2 7.8 16.2 16 16.2 29.6Z", band),
        p(rr(12.6, 25.4, 5.6, 10.4, 2.6), cup),
        p(rr(45.8, 25.4, 5.6, 10.4, 2.6), cup),
        p(rr(16.6, 26.4, 2.2, 8.4, 1.1), band),
        p(rr(45.2, 26.4, 2.2, 8.4, 1.1), band),
        p(rr(13.6, 26.8, 1.2, 4, 0.6), "#55555a"),
      ]
    }
    case "pen":
      return [g([p(rr(0, 0, 13, 1.8, 0.9), "#2f5fb3"), p("M13 0.1L15.4 0.9L13 1.7Z", "#e9d6b0"), p(rr(1.2, -0.5, 4, 0.7, 0.35), "#c4c7cc")], { transform: `translate(${n(32 + earX - 4.6)} 24.2) rotate(-28)` })]
    case "chain":
      return [p("M26.8 48.8C28.4 53.4 35.6 53.4 37.2 48.8L37.9 49.1C36.2 54.6 27.8 54.6 26.1 49.1Z", gold), circle(32, 53.6, 1, goldLo), circle(32, 53.4, 0.6, gold)]
  }
}

// ---------------------------------------------------------------------------------------------
// Assembly

/** The avatar as a tree of SVG elements in a 0 0 64 64 box, back to front, without the frame. */
export function avatarNodes(spec: AvatarSpec): SvgNode[] {
  const skin = avatarColor("skin", spec.skin)
  const hairC = avatarColor("hairColor", spec.hairColor)
  const hat = avatarColor("hatColor", spec.hatColor)
  const topC = avatarColor("topColor", spec.topColor)
  const s = SHAPES[spec.face] ?? SHAPES.oval
  const lightHair = luminance(hairC) > 0.45
  const x: Ctx = {
    s,
    skin,
    skinShade: mix(skin, DARK, 0.14),
    skinDeep: mix(skin, DARK, 0.3),
    hair: hairC,
    hairHi: mix(hairC, "#ffffff", lightHair ? 0.35 : 0.16),
    hairLo: mix(hairC, DARK, lightHair ? 0.18 : 0.24),
    hat,
    hatHi: mix(hat, "#ffffff", 0.16),
    hatLo: mix(hat, DARK, 0.2),
    top: topC,
    topHi: mix(topC, "#ffffff", luminance(topC) > 0.7 ? 0.6 : 0.2),
    topLo: mix(topC, DARK, luminance(topC) > 0.7 ? 0.1 : 0.2),
    // Very light hair still needs brows that read on the face.
    brow: mix(hairC, DARK, lightHair ? 0.45 : 0.15),
  }
  const hair = hairLayers(spec.hair, x)
  const beard = facialHair(spec.facialHair, x)
  const earX = sideAt(s)
  const earsHidden = !!hair.coversEars
  const ears = earsHidden
    ? []
    : both([ellipse(32 - earX, 31.2, 2.7, 3.7, skin), ellipse(32 - earX - 0.4, 31.2, 1.2, 2.2, x.skinShade)])
  return [
    ...hair.back,
    // Neck, in shade so the chin reads against it.
    p("M26.6 36H37.4V52H26.6Z", x.skinShade),
    p(`M26.6 40Q32 ${n(s.b + 4.6)} 37.4 40V44Q32 ${n(s.b + 6)} 26.6 44Z`, x.skinDeep, { opacity: 0.35 }),
    ...top(spec.top, x),
    ...hair.mid,
    ...ears,
    p(facePath(s), skin),
    // Cheek warmth, a flat soft blush.
    ellipse(23.4, 36, 2.6, 1.6, "#e8736b", { opacity: 0.16 }),
    ellipse(40.6, 36, 2.6, 1.6, "#e8736b", { opacity: 0.16 }),
    ...beard.under,
    ...nose(spec.nose, x),
    ...mouth(spec.mouth, x),
    ...beard.over,
    ...eyes(spec.eyes, x),
    ...brows(spec.brows, x),
    ...hair.front,
    ...glasses(spec.glasses, x),
    ...accessory(spec.accessory, x, earsHidden, earX),
  ]
}

export type AvatarShape = "square" | "rounded" | "circle"

/** Corner radius of the frame, in the 64 grid. */
export function frameRadius(shape: AvatarShape): number {
  return shape === "circle" ? 32 : shape === "rounded" ? 14 : 0
}

/** A short, stable id for a spec, for clip ids and cache keys. */
export function avatarKey(spec: AvatarSpec): string {
  return hash(JSON.stringify(spec)).toString(36)
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")

function serialize(node: SvgNode): string {
  const attrs = Object.entries(node.attrs)
    .map(([k, v]) => ` ${k}="${esc(String(v))}"`)
    .join("")
  if (!node.children?.length) return `<${node.tag}${attrs}/>`
  return `<${node.tag}${attrs}>${node.children.map(serialize).join("")}</${node.tag}>`
}

/**
 * The avatar as a complete standalone SVG document. `rounded` (default true) clips it to a rounded
 * square; `shape` picks square, rounded or circle and wins over `rounded`.
 */
export function avatarSvg(spec: AvatarSpec, opts: { size?: number; title?: string; rounded?: boolean; shape?: AvatarShape } = {}): string {
  const size = opts.size ?? 256
  const shape: AvatarShape = opts.shape ?? (opts.rounded === false ? "square" : "rounded")
  const r = frameRadius(shape)
  const id = `kav-${avatarKey(spec)}-${shape}`
  const bg = avatarColor("background", spec.background)
  const body = avatarNodes(spec).map(serialize).join("")
  const title = opts.title ? `<title>${esc(opts.title)}</title>` : ""
  const a11y = opts.title ? ` role="img" aria-label="${esc(opts.title)}"` : ` aria-hidden="true"`
  const clip = r > 0 ? `<defs><clipPath id="${id}"><rect width="64" height="64" rx="${r}"/></clipPath></defs>` : ""
  const open = r > 0 ? `<g clip-path="url(#${id})">` : "<g>"
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}"${a11y}>${title}${clip}${open}<rect width="64" height="64" fill="${bg}"/>${body}</g></svg>`
}
