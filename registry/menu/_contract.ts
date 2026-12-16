import type { ReactNode, RefObject } from "react"
import type { IconSvgElement } from "@hugeicons/react"
import { Globe02Icon, MoreHorizontalIcon, RefreshIcon, ViewIcon } from "@hugeicons/core-free-icons"

/**
 * Every menu variant takes these props: a short list of choices that drops from a button on desktop and
 * rises as an action sheet on phones. It is either a pick-one menu (every item has `checked`, the picked
 * one is marked) or a list of actions (items with an icon and an optional detail line).
 */
export type MenuItem = {
  id: string
  label: string
  /** A quiet second line, e.g. an account id, a file type or "Owner only". */
  detail?: string
  icon?: IconSvgElement
  /**
   * Set on every item to make a pick-one menu; true marks the current pick. The caller updates it
   * (and `triggerLabel`) after onPick. Leave out on every item for a menu of actions.
   */
  checked?: boolean
}

/** What a custom trigger needs to open the menu, take focus back when it closes, and name the panel. */
export type MenuTriggerProps = {
  open: boolean
  toggle: () => void
  ref: RefObject<HTMLButtonElement | null>
  /** The panel's id, for aria-controls while open. */
  id: string
}

export type MenuProps = {
  /** Names the menu for screen readers; phones show it as the sheet's title, e.g. "Account scope". */
  label: string
  items: MenuItem[]
  /** Called after the menu closes and focus is back on the trigger. */
  onPick?: (id: string) => void
  /** Which edge of the trigger the desktop panel lines up with. Defaults to "end". */
  align?: "start" | "end"
  /**
   * The text of the variant's own trigger, e.g. "All countries" or the current pick. An icon-only
   * trigger reads it as its name. Leave out when `renderTrigger` draws the button, or when the menu
   * opens only through `open`.
   */
  triggerLabel?: string
  /** A glyph before the trigger's text, or the whole trigger when `iconOnly`. */
  triggerIcon?: IconSvgElement
  /** A round, icon-only trigger, e.g. a row's ⋯. */
  iconOnly?: boolean
  /** A down chevron after the trigger's text. */
  chevron?: boolean
  /** Draws a custom trigger in place of the variant's own, e.g. a scope switch with a share bar. */
  renderTrigger?: (t: MenuTriggerProps) => ReactNode
  /**
   * Controlled open state, e.g. for a phone header pill that opens the sheet with no trigger inside the
   * menu. Without a trigger, focus goes back on close to whatever had it when the menu opened, and a
   * press on that element does not count as a press outside.
   */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** The surface the variant's own trigger sits on: "ghost" on white, "glass" on a glass card, "tile" on a colored tile. */
  tone?: "ghost" | "glass" | "tile"
}

/** Pick one: the account the whole page is scoped to, each with its id. */
export const sample: MenuProps = {
  label: "Account scope",
  triggerLabel: "All accounts",
  chevron: true,
  align: "start",
  items: [
    { id: "all", label: "All accounts", detail: "Main and 4 subaccounts", checked: true },
    { id: "main", label: "Main", detail: "a1b2c3d4", checked: false },
    { id: "eu", label: "Halden EU", detail: "e7f19a20", checked: false },
    { id: "us", label: "Halden US", detail: "5c0d83b1", checked: false },
    { id: "support", label: "Halden Support", detail: "9b42ce07", checked: false },
    { id: "video", label: "Halden Video", detail: "31aa6f58", checked: false },
  ],
}

/** Pick one, behind a filter pill with a glyph: no detail lines. */
export const sampleFilter: MenuProps = {
  label: "Country",
  triggerLabel: "All countries",
  triggerIcon: Globe02Icon,
  chevron: true,
  align: "start",
  items: [
    { id: "all", label: "All countries", checked: true },
    { id: "egypt", label: "Egypt", checked: false },
    { id: "pakistan", label: "Pakistan", checked: false },
    { id: "india", label: "India", checked: false },
    { id: "mexico", label: "Mexico", checked: false },
    { id: "germany", label: "Germany", checked: false },
  ],
}

/** Actions behind a row's ⋯: each with a glyph and a detail line, no check. */
export const sampleActions: MenuProps = {
  label: "API secret 1",
  triggerLabel: "Options for API secret 1",
  triggerIcon: MoreHorizontalIcon,
  iconOnly: true,
  align: "end",
  items: [
    { id: "reveal", label: "Reveal and copy", detail: "Owner only", icon: ViewIcon },
    { id: "rotate", label: "Rotate", detail: "New secret first, then retire this one", icon: RefreshIcon },
  ],
}
