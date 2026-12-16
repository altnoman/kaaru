import type { Ref } from "react"
import type { IconSvgElement } from "@hugeicons/react"
import { PlusSignIcon } from "@hugeicons/core-free-icons"

/**
 * Every button variant takes these props: one action with its label and an optional icon.
 * `tone` sets its weight: "accent" for the page's one main action, "ink" for the main action
 * inside a sheet or form, "quiet" for toolbar and secondary actions.
 */
export type ButtonProps = {
  label: string
  /** Leading icon. */
  icon?: IconSvgElement
  /** Trailing icon, e.g. a chevron on a button that opens a menu. */
  trailingIcon?: IconSvgElement
  /** Defaults to the variant's own main look. */
  tone?: "accent" | "ink" | "quiet"
  onClick?: () => void
  type?: "button" | "submit"
  disabled?: boolean
  ref?: Ref<HTMLButtonElement>
  /** Set when the button opens a menu. */
  hasPopup?: "menu" | "dialog"
  expanded?: boolean
  controls?: string
  /** Fills the width of its row, e.g. the buttons in a sheet's footer. */
  stretch?: boolean
}

export const sample = {
  label: "Add funds",
  icon: PlusSignIcon,
  tone: "accent",
} satisfies ButtonProps
