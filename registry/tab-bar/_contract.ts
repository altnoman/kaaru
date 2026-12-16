import type { IconSvgElement } from "@hugeicons/react"
import {
  Analytics01Icon,
  CallAddIcon,
  CallIcon,
  DashboardSquare01Icon,
  Settings01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons"

/** Every tab-bar variant takes these props: the bottom tab bar of a phone app. */
export type TabBarItem = { id: string; label: string; icon: IconSvgElement; badge?: number }

export type TabBarProps = {
  items: TabBarItem[]
  activeId: string
  onSelect?: (id: string) => void
  /** A round action beside the tabs, e.g. "Add funds" or "New call". Bars with no place for it ignore it. */
  action?: { label: string; icon: IconSvgElement }
  onAction?: () => void
  /**
   * A live pill beside the tabs for the one number that stops service, e.g. days of balance left: the
   * number, its words, a row of `slots` dots lit up to the number, and a detail when there is room.
   * Pressing it calls onAction.
   */
  status?: { value: number; label: string; slots?: number; detail?: string }
}

export const sample: TabBarProps = {
  items: [
    { id: "overview", label: "Overview", icon: DashboardSquare01Icon },
    { id: "calls", label: "Calls", icon: CallIcon, badge: 4 },
    { id: "team", label: "Team", icon: UserGroupIcon },
    { id: "reports", label: "Reports", icon: Analytics01Icon },
    { id: "settings", label: "Settings", icon: Settings01Icon },
  ],
  activeId: "overview",
  action: { label: "New call", icon: CallAddIcon },
}
