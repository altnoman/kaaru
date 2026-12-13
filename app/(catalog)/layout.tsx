import * as stylex from "@stylexjs/stylex"

import { Toaster } from "@/components/toast"
import { TopBar } from "@/components/top-bar"

const PHONE = "@media (max-width: 639px)"

export default function CatalogLayout({ children }: { children: React.ReactNode }) {
  return (
    <div {...stylex.props(styles.shell)}>
      <TopBar />
      <main {...stylex.props(styles.main)}>{children}</main>
      <Toaster />
    </div>
  )
}

const styles = stylex.create({
  shell: { minHeight: "100dvh", display: "flex", flexDirection: "column" },
  main: {
    flex: 1,
    minWidth: 0,
    paddingTop: { default: 56, [PHONE]: 32 },
    paddingInline: { default: 20, [PHONE]: 16 },
    paddingBottom: 96,
  },
})
