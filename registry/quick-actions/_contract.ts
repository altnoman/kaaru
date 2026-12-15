import type { IconSvgElement } from "@hugeicons/react"
import {
  CallAddIcon,
  Download04Icon,
  Invoice01Icon,
  LayoutGridIcon,
  Notification01Icon,
  SentIcon,
  SmartPhone01Icon,
  UserAdd01Icon,
  WorkflowSquare01Icon,
} from "@hugeicons/core-free-icons"

/** Every quick-actions variant takes these props: a card of common shortcuts. */
export type QuickAction = { id: string; label: string; description?: string; icon: IconSvgElement }

export type QuickActionsProps = {
  title: string
  subtitle: string
  actions: QuickAction[]
  onAction?: (id: string) => void
}

export const sample: QuickActionsProps = {
  title: "Quick actions",
  subtitle: "What admins do most",
  actions: [
    { id: "number", label: "Buy a number", description: "Local, toll-free or mobile", icon: CallAddIcon },
    { id: "user", label: "Add a user", description: "Assign a line and a device", icon: UserAdd01Icon },
    { id: "flow", label: "Edit call flow", description: "Hours, menus and overflow", icon: WorkflowSquare01Icon },
    { id: "invoice", label: "Download invoice", description: "November, $4,218.40", icon: Invoice01Icon },
  ],
}

/** Six shortcuts for a 2×3 grid; one has no description. */
export const sampleShortcuts: QuickActionsProps = {
  title: "Quick actions",
  subtitle: "Shortcuts to the pages you open most",
  actions: [
    { id: "numbers", label: "Buy numbers", description: "11 countries in use", icon: SmartPhone01Icon },
    { id: "app", label: "Create an application", icon: LayoutGridIcon },
    { id: "invite", label: "Invite team member", description: "Access level and API keys", icon: UserAdd01Icon },
    { id: "alerts", label: "Set up account notifications", description: "Fraud and balance alerts", icon: Notification01Icon },
    { id: "test", label: "Send a test SMS", description: "Try it out with your key", icon: SentIcon },
    { id: "usage", label: "Download usage", description: "CSV by email: month, API, direction", icon: Download04Icon },
  ],
}
