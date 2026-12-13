import type { IconSvgElement } from "@hugeicons/react"
import {
  Analytics01Icon,
  CallIcon,
  CodeIcon,
  HeadsetIcon,
  Message01Icon,
  DashboardSquare01Icon,
  HelpCircleIcon,
  Invoice01Icon,
  Settings01Icon,
  SmartPhone01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons"

/** Every sidebar variant takes these props, so variants swap freely. */
export type SidebarItem = { id: string; label: string; icon: IconSvgElement; badge?: number }

/** A workspace or product with its own pages, for sidebars that list several. */
export type SidebarGroup = { id: string; label: string; icon: IconSvgElement; items: SidebarItem[] }

export type SidebarProps = {
  brand: { name: string; logo?: string }
  items: SidebarItem[]
  /** Pinned to the bottom: settings, help. */
  secondary?: SidebarItem[]
  activeId: string
  user: { name: string; role: string; avatar: string }
  onSelect?: (id: string) => void
  /** Every workspace, for sidebars that show them all; the active one lists its pages. */
  groups?: SidebarGroup[]
  activeGroupId?: string
  onGroupSelect?: (id: string) => void
  /** A search control in the sidebar head. */
  search?: { label: string }
  onSearch?: () => void
  /** A notifications button beside the person, with a dot when something is unread. */
  notifications?: { unread: boolean; label: string }
  onNotifications?: () => void
}

export const sample: SidebarProps = {
  brand: { name: "Halden Voice" },
  items: [
    { id: "overview", label: "Overview", icon: DashboardSquare01Icon },
    { id: "calls", label: "Calls", icon: CallIcon, badge: 12 },
    { id: "numbers", label: "Numbers", icon: SmartPhone01Icon },
    { id: "users", label: "Users", icon: UserGroupIcon },
    { id: "billing", label: "Billing", icon: Invoice01Icon, badge: 1 },
    { id: "reports", label: "Reports", icon: Analytics01Icon },
  ],
  secondary: [
    { id: "settings", label: "Settings", icon: Settings01Icon },
    { id: "help", label: "Help", icon: HelpCircleIcon },
  ],
  activeId: "overview",
  user: { name: "Faisal Rahman", role: "Admin", avatar: "/avatars/faisal.svg" },
  groups: [
    {
      id: "phone",
      label: "Business phone",
      icon: CallIcon,
      items: [
        { id: "overview", label: "Overview", icon: DashboardSquare01Icon },
        { id: "calls", label: "Calls", icon: CallIcon, badge: 12 },
        { id: "numbers", label: "Numbers", icon: SmartPhone01Icon },
        { id: "users", label: "Users", icon: UserGroupIcon },
        { id: "billing", label: "Billing", icon: Invoice01Icon, badge: 1 },
        { id: "reports", label: "Reports", icon: Analytics01Icon },
      ],
    },
    {
      id: "contact",
      label: "Contact center",
      icon: HeadsetIcon,
      items: [
        { id: "queues", label: "Queues", icon: HeadsetIcon, badge: 3 },
        { id: "agents", label: "Agents", icon: UserGroupIcon },
      ],
    },
    {
      id: "messaging",
      label: "Messaging",
      icon: Message01Icon,
      items: [{ id: "campaigns", label: "Campaigns", icon: Message01Icon }],
    },
    {
      id: "developers",
      label: "Developers",
      icon: CodeIcon,
      items: [{ id: "keys", label: "API keys", icon: CodeIcon }],
    },
  ],
  activeGroupId: "phone",
  search: { label: "Search" },
  notifications: { unread: true, label: "Notifications" },
}
