/**
 * Every figure variant takes these props: one big number with a small trailing unit, the readout at the
 * head of a card. `size` sets its weight; `tone` the surface it sits on.
 */
export type FigureProps = {
  /** The number as written, e.g. "$1,498.20" or "4.41". */
  value: string
  /** A small trailing unit, e.g. "MOS" or "calls". */
  unit?: string
  /** "s" for a figure in a row, "m" for a tile, "l" for a card's lead, "xl" for the page's one hero number. */
  size?: "s" | "m" | "l" | "xl"
  /** "light" (default) on white, "dark" on a glass card or colored tile. */
  tone?: "light" | "dark"
  /** A small leading mark at half size, e.g. "$" before "2,140". */
  prefix?: string
  /** A quiet line under the figure, e.g. "short" or "covered". */
  caption?: string
}

export const sample = {
  value: "$1,498.20",
  size: "xl",
  tone: "dark",
} satisfies FigureProps

export const samples = [
  { value: "$1,498.20", size: "xl", tone: "dark" },
  { value: "$5,105", size: "l", tone: "dark" },
  { value: "4.41", unit: "MOS", size: "m" },
  { value: "68,940", unit: "calls", size: "s" },
] satisfies FigureProps[]
