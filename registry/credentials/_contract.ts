import type { IconSvgElement } from "@hugeicons/react"
import { RefreshIcon, ViewIcon } from "@hugeicons/core-free-icons"

/**
 * Every credentials variant takes these props: the keys, secrets and settings an app signs in with.
 * A key can be copied, a secret opens a menu (reveal, rotate), and a setting is read only.
 */
export type CredentialKind = "key" | "secret" | "setting"

export type Credential = {
  id: string
  label: string
  /** key: shown in full and copyable. secret: masked, with a menu. setting: plain text, no action. */
  kind: CredentialKind
  /** The key, the mask (e.g. "••••••••••••") or the setting's value. */
  value: string
  /** A plain note after the value, e.g. "created Oct 2, 2025". */
  note?: string
  /** A short badge after the label when it is due, e.g. "Rotate soon". */
  badge?: string
  /** A short button at a setting's end, e.g. "Manage", for a setting kept on another page. */
  action?: string
}

/** One entry in a secret's menu. */
export type CredentialOption = { id: string; label: string; detail?: string; icon?: IconSvgElement }

export type CredentialsProps = {
  title: string
  subtitle: string
  items: Credential[]
  /** The options in each secret's menu, e.g. Reveal and copy, Rotate. Secrets get no menu when left out. */
  secretOptions?: CredentialOption[]
  /** Called after a key's value is copied to the clipboard. */
  onCopy?: (id: string) => void
  /** Called with the secret's id and the option picked. */
  onSecretOption?: (id: string, optionId: string) => void
  /** Called with the item id when its action is pressed. */
  onAction?: (id: string) => void
}

export const sample: CredentialsProps = {
  title: "API credentials",
  subtitle: "For the scope you’re in: each subaccount has its own key · Main",
  items: [
    { id: "key", label: "API key", kind: "key", value: "a1b2c3d4" },
    { id: "secret-1", label: "API secret 1", kind: "secret", value: "••••••••••••", note: "created Oct 2, 2025", badge: "Rotate soon" },
    { id: "secret-2", label: "API secret 2", kind: "secret", value: "••••••••••••", note: "created Nov 3, 2026" },
    { id: "type", label: "Messaging API type", kind: "setting", value: "Messages API" },
  ],
  secretOptions: [
    { id: "reveal", label: "Reveal and copy", detail: "Owner only", icon: ViewIcon },
    { id: "rotate", label: "Rotate", detail: "New secret first, then retire this one", icon: RefreshIcon },
  ],
}
