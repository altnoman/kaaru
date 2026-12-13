"use client"

import { useEffect, useState, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Menu01Icon } from "@hugeicons/core-free-icons"

import { Sheet } from "./sheet"

const WIDE = "@media (min-width: 860px)"
const NARROW = "@media (max-width: 859px)"
const PHONE = "@media (max-width: 639px)"
const SMALL_TABLET = "@media (min-width: 640px) and (max-width: 859px)"

type Props = { rail: ReactNode; toolbar?: ReactNode; children: ReactNode }

/**
 * Rail on the left, content on the right. Below 860px the rail moves into a sheet, opened
 * from a pill at the start of the toolbar row.
 */
export function RailLayout({ rail, toolbar, children }: Props) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  useEffect(() => setOpen(false), [pathname])

  return (
    <div {...stylex.props(styles.body)}>
      <aside {...stylex.props(styles.rail)}>{rail}</aside>
      <div {...stylex.props(styles.content)}>
        <div {...stylex.props(styles.toolbar, !toolbar && styles.toolbarNarrowOnly)}>
          <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" {...stylex.props(styles.browse)}>
            <HugeiconsIcon icon={Menu01Icon} size={16} strokeWidth={1.6} />
            Browse
          </button>
          {toolbar}
        </div>
        {children}
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="Browse">
        {rail}
      </Sheet>
    </div>
  )
}

const styles = stylex.create({
  body: {
    display: "grid",
    gridTemplateColumns: { default: "208px minmax(0, 1fr)", [NARROW]: "minmax(0, 1fr)" },
    columnGap: 48,
    alignItems: "start",
  },
  rail: {
    display: { default: "block", [NARROW]: "none" },
    position: "sticky",
    top: 20,
    maxHeight: "calc(100dvh - 40px)",
    overflowY: "auto",
    overscrollBehavior: "contain",
    // No visible bar: with "always show scroll bars" on, it sat on top of the counts and cut them
    // off. The rail still scrolls with the wheel, trackpad and keyboard.
    scrollbarWidth: "none",
    "::-webkit-scrollbar": { display: "none" },
    paddingBottom: 20,
  },
  content: { minWidth: 0, display: "flex", flexDirection: "column", gap: 24 },
  // Below 860px the controls sit in one row that scrolls sideways, edge to edge, like a pill shelf.
  toolbar: {
    display: "flex",
    flexWrap: { default: "wrap", [NARROW]: "nowrap" },
    alignItems: "center",
    gap: 8,
    minWidth: 0,
    overflowX: { default: "visible", [NARROW]: "auto" },
    scrollbarWidth: "none",
    // Bleed to the screen edges: the main column pads 20px, 16px on phones.
    marginInline: { default: 0, [SMALL_TABLET]: -20, [PHONE]: -16 },
    paddingInline: { default: 0, [SMALL_TABLET]: 20, [PHONE]: 16 },
    paddingBlock: { default: 0, [NARROW]: 4 },
    marginBlock: { default: 0, [NARROW]: -4 },
  },
  toolbarNarrowOnly: { display: { default: "flex", [WIDE]: "none" } },
  browse: {
    display: { default: "none", [NARROW]: "inline-flex" },
    flexShrink: 0,
    alignItems: "center",
    gap: 6,
    height: 32,
    paddingInline: 14,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
  },
})
