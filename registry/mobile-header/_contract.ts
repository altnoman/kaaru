import type { IconSvgElement } from "@hugeicons/react"
import { Notification03Icon, Search01Icon } from "@hugeicons/core-free-icons"

/** A made-up mark for the sample brand: sound bars on an ink tile. */
const haldenMark = `data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 28 28'><rect width='28' height='28' rx='7' fill='#1C1C1F'/><path d='M8 12.5v3M12 9.5v9M16 7.5v13M20 11v6' stroke='#FFFFFF' stroke-width='2' stroke-linecap='round'/></svg>",
)}`

/** Every mobile-header variant takes these props: the large-title header of a phone screen. */
export type MobileHeaderProps = {
  title: string
  subtitle?: string
  user: { name: string; avatar: string }
  /** Short label for the trailing button, e.g. "New". */
  action?: string
  onAction?: () => void
  /** The app's mark or name, for bars that lead with it. */
  brand?: { name: string; logo?: string }
  /** The current workspace, drawn as a pill or selector that opens a workspace switcher. */
  switcher?: { label: string }
  onSwitch?: () => void
  /** Icon buttons in the bar, e.g. search and notifications; `dot` marks unread. */
  actions?: { id: string; icon: IconSvgElement; label: string; dot?: boolean }[]
  onActionPress?: (id: string) => void
}

export const sample: MobileHeaderProps = {
  title: "Overview",
  subtitle: "Tuesday, November 25",
  user: { name: "Faisal Rahman", avatar: "/avatars/faisal.svg" },
  action: "New",
  brand: { name: "Halden Voice", logo: haldenMark },
  switcher: { label: "Contact center" },
  actions: [
    { id: "search", icon: Search01Icon, label: "Search" },
    { id: "notifications", icon: Notification03Icon, label: "Notifications", dot: true },
  ],
}
