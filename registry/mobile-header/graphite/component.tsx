"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { UnfoldMoreIcon } from "@hugeicons/core-free-icons"

import type { MobileHeaderProps } from "../_contract"

/**
 * A frosted white navigation bar: the app's mark at the start, the current workspace as a gray pill
 * with an up-down glyph in the middle, the person's photo at the end. Under it a bold 30px large title
 * and one muted line. No hairline under the bar; the blur carries it.
 */
export function MobileHeader({ title, subtitle, user, action, onAction, brand, switcher, onSwitch }: MobileHeaderProps) {
  return (
    <header {...stylex.props(s.root)}>
      <div {...stylex.props(s.phoneBar)}>
        {brand?.logo ? (
          <img src={brand.logo} alt={brand.name} width={28} height={28} {...stylex.props(s.mark)} />
        ) : (
          <span aria-hidden {...stylex.props(s.markSpace)} />
        )}
        {switcher ? (
          <button type="button" onClick={onSwitch} aria-haspopup="dialog" {...stylex.props(s.phoneSwitch)}>
            <span>{switcher.label}</span>
            <HugeiconsIcon icon={UnfoldMoreIcon} size={14} aria-hidden />
          </button>
        ) : action ? (
          <button type="button" onClick={onAction} {...stylex.props(s.phoneSwitch)}>
            {action}
          </button>
        ) : null}
        <img src={user.avatar} alt={user.name} width={30} height={30} {...stylex.props(s.avatar)} />
      </div>
      <div {...stylex.props(s.titles)}>
        <h1 {...stylex.props(s.title)}>{title}</h1>
        {subtitle ? <p {...stylex.props(s.sub)}>{subtitle}</p> : null}
      </div>
    </header>
  )
}

const s = stylex.create({
  root: { boxSizing: "border-box", width: "100%", backgroundColor: "#FFFFFF", color: "#1C1C1F", fontFamily: "inherit" },
  phoneBar: {
    position: "sticky",
    top: 0,
    zIndex: 1,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingTop: "calc(env(safe-area-inset-top) + 8px)",
    paddingBottom: 8,
    paddingInline: 16,
    backgroundColor: "rgba(255, 255, 255, 0.88)",
    backdropFilter: "blur(16px)",
  },
  mark: { display: "block", width: 28, height: 28, borderRadius: 7, flexShrink: 0 },
  markSpace: { width: 28, height: 28, flexShrink: 0 },
  phoneSwitch: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    minWidth: 0,
    height: 32,
    margin: 0,
    paddingBlock: 0,
    paddingInline: 12,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: "#E8E8EB",
    color: "#1C1C1F",
    font: "inherit",
    fontSize: 14,
    fontWeight: 600,
    whiteSpace: "nowrap",
    cursor: "pointer",
    outlineColor: "#1C1C1F",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  avatar: { display: "block", width: 30, height: 30, borderRadius: 999, objectFit: "cover", flexShrink: 0, backgroundColor: "#E8E8EB" },
  titles: { display: "flex", flexDirection: "column", gap: 6, paddingTop: 8, paddingInline: 16, paddingBottom: 12 },
  title: { margin: 0, fontSize: 30, fontWeight: 700, lineHeight: 1.15, letterSpacing: "-0.02em" },
  sub: { margin: 0, fontSize: 14, lineHeight: 1.5, color: "#7A7A82" },
})
