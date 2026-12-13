"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { DashboardSquare01Icon, Search01Icon } from "@hugeicons/core-free-icons"

import type { TopBarProps } from "../_contract"

const TABLET = "@media (max-width: 1023px)"

/**
 * A white 64px bar on one hairline. The workspace leads with a small blue tile and a white glyph,
 * then plain 36px icon buttons that warm to a faint gray on hover, and the person's photo at the end.
 * Counts sit in tiny charcoal pills on the icons.
 */
export function TopBar({ workspace, searchPlaceholder, actions, user, onAction }: TopBarProps) {
  return (
    <header {...stylex.props(styles.bar)}>
      <div {...stylex.props(styles.title)}>
        <span aria-hidden {...stylex.props(styles.tile)}>
          <HugeiconsIcon icon={DashboardSquare01Icon} size={16} strokeWidth={2} />
        </span>
        <span {...stylex.props(styles.name)}>{workspace}</span>
      </div>
      <div {...stylex.props(styles.end)}>
        <button type="button" onClick={() => onAction?.("search")} aria-label={searchPlaceholder} title={searchPlaceholder} {...stylex.props(styles.iconBtn)}>
          <HugeiconsIcon icon={Search01Icon} size={18} aria-hidden />
        </button>
        {actions.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => onAction?.(a.id)}
            aria-label={a.badge ? `${a.label}, ${a.badge} new` : a.label}
            title={a.label}
            {...stylex.props(styles.iconBtn)}
          >
            <HugeiconsIcon icon={a.icon} size={18} aria-hidden />
            {a.badge ? (
              <span aria-hidden {...stylex.props(styles.badge)}>
                {a.badge}
              </span>
            ) : null}
          </button>
        ))}
        <img src={user.avatar} alt={user.name} title={`${user.name} · ${user.role}`} width={30} height={30} {...stylex.props(styles.avatar)} />
      </div>
    </header>
  )
}

const styles = stylex.create({
  bar: {
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    width: "100%",
    height: 64,
    paddingInline: { default: 24, [TABLET]: 16 },
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "#E3E3E6",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  title: { display: "flex", alignItems: "center", gap: 12, minWidth: 0 },
  tile: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 28,
    height: 28,
    flexShrink: 0,
    borderRadius: 7,
    backgroundColor: "#1A9CEB",
    color: "#FFFFFF",
  },
  name: {
    fontSize: { default: 18, [TABLET]: 16 },
    fontWeight: 500,
    letterSpacing: "-0.01em",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  end: { display: "flex", alignItems: "center", gap: 8, flexShrink: 0 },
  iconBtn: {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 36,
    height: 36,
    padding: 0,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: { default: "transparent", ":hover": "#F7F7F8" },
    color: "#1C1C1F",
    font: "inherit",
    cursor: "pointer",
    outlineColor: "#1C1C1F",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  badge: {
    position: "absolute",
    top: 3,
    insetInlineEnd: 2,
    boxSizing: "border-box",
    minWidth: 16,
    height: 16,
    paddingInline: 4,
    borderRadius: 999,
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: "#FFFFFF",
    backgroundColor: "#1C1C1F",
    color: "#FFFFFF",
    fontSize: 9.5,
    fontWeight: 600,
    lineHeight: "13px",
    textAlign: "center",
    fontVariantNumeric: "tabular-nums",
  },
  avatar: { display: "block", width: 30, height: 30, marginInlineStart: 4, borderRadius: 999, objectFit: "cover", flexShrink: 0, backgroundColor: "#E8E8EB" },
})
