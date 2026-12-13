import type { IconSvgElement } from "@hugeicons/react"
import {
  CallIcon,
  CodeIcon,
  HeadsetIcon,
  Invoice01Icon,
  Message01Icon,
} from "@hugeicons/core-free-icons"

/**
 * Every workspace-switcher variant takes these props: a sheet (phone) that lists the products or
 * workspaces of one app, each on a colored tile, with the current one marked, an appearance switch
 * and one extra link (language, help…) at the foot.
 */
export type Workspace = {
  id: string
  name: string
  /** Who it is for, or what it holds, in a few words. */
  description?: string
  icon: IconSvgElement
  /** The tile color, as any CSS color. Glyphs on it are white. */
  color: string
  current?: boolean
}

export type ThemeMode = "system" | "light" | "dark"

export type WorkspaceSwitcherProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  workspaces: Workspace[]
  onSelect?: (id: string) => void
  /** Label over the appearance switch. Leave out to hide the switch. */
  settingsLabel?: string
  theme?: ThemeMode
  onThemeChange?: (mode: ThemeMode) => void
  /** One extra link at the foot, e.g. the other language. */
  link?: { label: string }
  onLink?: () => void
  /**
   * "modal" (default) opens over the page with the native <dialog> top layer.
   * "inline" renders the sheet in place, for previews and docs.
   */
  presentation?: "modal" | "inline"
}

export const sample: Omit<WorkspaceSwitcherProps, "open" | "onOpenChange"> = {
  title: "Workspaces",
  workspaces: [
    { id: "contact", name: "Contact center", description: "Supervisors and agents", icon: HeadsetIcon, color: "#1A9CEB", current: true },
    { id: "phone", name: "Business phone", description: "IT admins and office managers", icon: CallIcon, color: "#14B46E" },
    { id: "messaging", name: "Messaging", description: "Marketing and support teams", icon: Message01Icon, color: "#EE3D5B" },
    { id: "developers", name: "Developers", description: "Engineers building on the API", icon: CodeIcon, color: "#5B5BF0" },
    { id: "billing", name: "Billing", description: "Finance and account owners", icon: Invoice01Icon, color: "#F08C1A" },
  ],
  settingsLabel: "Appearance",
  link: { label: "Switch to Spanish" },
}
