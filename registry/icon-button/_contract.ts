import type { Ref } from "react"
import type { IconSvgElement } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

/**
 * Every icon-button variant takes these props: a round button with one icon and an accessible name.
 * `tone`: "ghost" on cards, "solid" for a strong ink action, "accent" for the brand action,
 * "glass" when it sits on a page wash or glass card, "tile" on a colored gradient tile.
 */
export type IconButtonProps = {
  icon: IconSvgElement
  /** Accessible name, also the native title. */
  label: string
  tone?: "ghost" | "solid" | "accent" | "glass" | "tile"
  onClick?: () => void
  disabled?: boolean
  ref?: Ref<HTMLButtonElement>
  hasPopup?: "menu" | "dialog"
  expanded?: boolean
  controls?: string
  /** Diameter in px. Defaults to the variant's own size. */
  size?: number
}

export const sample = {
  icon: ArrowUpRight01Icon,
  label: "Payment history",
  tone: "ghost",
} satisfies IconButtonProps
