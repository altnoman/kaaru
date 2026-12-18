import { Tooltips } from "./tooltips"
import * as stylex from "@stylexjs/stylex"

import { FlyingHover } from "./flying-hover"
import { Toaster } from "./toast"
import { ConfirmHost } from "./confirm"
import { AccountSync } from "./account/account-sync"
import { NotifyPrompt } from "./notify-prompt"
import { Sounds } from "./sounds"
import { TopBar } from "./top-bar"

const PHONE = "@media (max-width: 639px)"

type Props = {
  children: React.ReactNode
  /** Passed to the top bar; null marks no section as current, as on a 404. */
  section?: string | null
}

/** The page frame every catalog page shares: top bar, main column, toasts and the flying hover. */
export function CatalogShell({ children, section }: Props) {
  return (
    <div {...stylex.props(styles.shell)}>
      <TopBar section={section} />
      <main {...stylex.props(styles.main)}>{children}</main>
      <Toaster />
      <ConfirmHost />
      <Tooltips />
      <FlyingHover />
      <AccountSync />
      <Sounds />
      <NotifyPrompt />
    </div>
  )
}

const styles = stylex.create({
  shell: { minHeight: "100dvh", display: "flex", flexDirection: "column" },
  main: {
    flex: 1,
    minWidth: 0,
    paddingTop: { default: 56, [PHONE]: 32 },
    // Clear of the notch when a phone is on its side (the viewport covers the whole screen).
    paddingLeft: { default: "max(20px, env(safe-area-inset-left))", [PHONE]: "max(16px, env(safe-area-inset-left))" },
    paddingRight: { default: "max(20px, env(safe-area-inset-right))", [PHONE]: "max(16px, env(safe-area-inset-right))" },
    paddingBottom: 96,
  },
})
