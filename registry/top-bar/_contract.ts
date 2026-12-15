import type { IconSvgElement } from "@hugeicons/react"
import {
  CallIcon,
  DashboardSquare01Icon,
  HelpCircleIcon,
  Invoice01Icon,
  Notification01Icon,
  SmartPhone01Icon,
} from "@hugeicons/core-free-icons"

/** Every top-bar variant takes these props: the strip above the page. */
export type TopBarAction = { id: string; label: string; icon: IconSvgElement; badge?: number }

/** A section link shown in the bar, for products whose main nav lives at the top. */
export type TopBarNavItem = {
  id: string
  label: string
  /** A glyph, for bars that draw nav as icon tiles (the label becomes the tooltip). */
  icon?: IconSvgElement
  /** Bars that cluster nav put consecutive items of one group in one track; items without a group stand alone. */
  group?: string
}

/** One thing the page can be narrowed to: everything, or one part of it. */
export type TopBarScope = {
  id: string
  label: string
  /** A muted second line in the scope menu, e.g. an account id. */
  detail?: string
  /** This scope's part of the whole, 0 to 1, for bars that draw each part's slice. Leave out on the scope that means everything. */
  share?: number
  /** A short note under the switch while this scope is picked, e.g. "5 accounts" or "28% of spend". */
  caption?: string
}

export type TopBarProps = {
  /** Workspace or account name, often with a switcher. */
  workspace: string
  searchPlaceholder: string
  actions: TopBarAction[]
  user: { name: string; role: string; avatar: string }
  onAction?: (id: string) => void
  /** Optional section links. Variants with in-bar nav show them; others ignore them. */
  nav?: TopBarNavItem[]
  activeNavId?: string
  onNavigate?: (id: string) => void
  /** The product's mark and name, for bars that lead with it. */
  brand?: { name: string; logo?: string }
  /** The current page's name, for bars that show it, e.g. a phone bar's compact title once the page scrolls. */
  title?: string
  /** Opens search, for bars whose search is a button. */
  onSearch?: () => void
  /** Scopes for bars with a scope switch; the picked one sets every widget on the page. */
  scopes?: TopBarScope[]
  scopeId?: string
  onScopeChange?: (id: string) => void
  /** Names the scope switch and its menu, e.g. "Account scope". */
  scopeLabel?: string
}

export const sample: TopBarProps = {
  workspace: "Halden Voice",
  searchPlaceholder: "Search numbers, users, calls…",
  actions: [
    { id: "help", label: "Help", icon: HelpCircleIcon },
    { id: "alerts", label: "Alerts", icon: Notification01Icon, badge: 3 },
  ],
  user: { name: "Faisal Rahman", role: "Admin", avatar: "/avatars/faisal.svg" },
  nav: [
    { id: "overview", label: "Overview", icon: DashboardSquare01Icon },
    { id: "calls", label: "Calls", icon: CallIcon, group: "Monitor" },
    { id: "numbers", label: "Numbers", icon: SmartPhone01Icon, group: "Build" },
    { id: "billing", label: "Billing", icon: Invoice01Icon, group: "Control" },
  ],
  activeNavId: "overview",
  brand: { name: "Halden Voice" },
  title: "Overview",
  scopes: [
    { id: "all", label: "All accounts", detail: "Main and 4 subaccounts", caption: "5 accounts" },
    { id: "main", label: "Main", detail: "a1b2c3d4", share: 0.09, caption: "9% of spend" },
    { id: "eu", label: "Halden EU", detail: "e7f19a20", share: 0.53, caption: "53% of spend" },
    { id: "us", label: "Halden US", detail: "5c0d83b1", share: 0.28, caption: "28% of spend" },
    { id: "support", label: "Halden Support", detail: "9b42ce07", share: 0.07, caption: "7% of spend" },
    { id: "video", label: "Halden Video", detail: "31aa6f58", share: 0.03, caption: "3% of spend" },
  ],
  scopeId: "all",
  scopeLabel: "Account scope",
}
