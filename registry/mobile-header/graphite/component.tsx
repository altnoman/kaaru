"use client"

import * as stylex from "@stylexjs/stylex"

import type { MobileHeaderProps } from "../_contract"

/**
 * A frosted white navigation bar with a gray pill button and the person's photo, over a bold 30px
 * large title and one muted line. No hairline under the bar; the blur carries it.
 */
export function MobileHeader({ title, subtitle, user, action, onAction }: MobileHeaderProps) {
  return (
    <header {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.bar)}>
        {action ? (
          <button type="button" onClick={onAction} {...stylex.props(styles.pill)}>
            {action}
          </button>
        ) : (
          <span />
        )}
        <img src={user.avatar} alt={user.name} width={30} height={30} {...stylex.props(styles.avatar)} />
      </div>
      <div {...stylex.props(styles.titles)}>
        <h1 {...stylex.props(styles.title)}>{title}</h1>
        {subtitle ? <p {...stylex.props(styles.sub)}>{subtitle}</p> : null}
      </div>
    </header>
  )
}

const styles = stylex.create({
  root: { boxSizing: "border-box", width: "100%", backgroundColor: "#FFFFFF", color: "#1C1C1F", fontFamily: "inherit" },
  bar: {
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
  pill: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    height: 32,
    paddingBlock: 0,
    paddingInline: 12,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: "#E8E8EB",
    color: "#1C1C1F",
    font: "inherit",
    fontSize: 14,
    fontWeight: 600,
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
