"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"

import type { TabBarProps } from "../_contract"

/**
 * A frosted white tab bar on one top hairline. Tabs are gray icons over 10px labels; the current one
 * turns ink and its glyph thickens. Counts sit in tiny charcoal pills on the icon.
 */
export function TabBar({ items, activeId, onSelect }: TabBarProps) {
  return (
    <nav aria-label="Tabs" {...stylex.props(styles.bar)}>
      {items.map((it) => {
        const on = it.id === activeId
        return (
          <button
            key={it.id}
            type="button"
            aria-current={on ? "page" : undefined}
            aria-label={it.badge ? `${it.label}, ${it.badge} new` : undefined}
            onClick={() => onSelect?.(it.id)}
            {...stylex.props(styles.tab, on && styles.tabOn)}
          >
            <span {...stylex.props(styles.icon)}>
              <HugeiconsIcon icon={it.icon} size={22} strokeWidth={on ? 2 : 1.5} aria-hidden />
              {it.badge ? (
                <span aria-hidden {...stylex.props(styles.badge)}>
                  {it.badge}
                </span>
              ) : null}
            </span>
            <span {...stylex.props(styles.label)}>{it.label}</span>
          </button>
        )
      })}
    </nav>
  )
}

const styles = stylex.create({
  bar: {
    boxSizing: "border-box",
    display: "flex",
    width: "100%",
    paddingTop: 6,
    paddingBottom: "calc(env(safe-area-inset-bottom) + 6px)",
    paddingInline: 4,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    backdropFilter: "blur(16px)",
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "#E3E3E6",
    fontFamily: "inherit",
  },
  tab: {
    flexGrow: 1,
    flexBasis: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 2,
    minWidth: 0,
    paddingBlock: 4,
    paddingInline: 0,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: "transparent",
    color: "#7A7A82",
    font: "inherit",
    cursor: "pointer",
    outlineColor: "#1C1C1F",
    outlineOffset: -2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  tabOn: { color: "#1C1C1F" },
  icon: { position: "relative", display: "inline-flex" },
  badge: {
    position: "absolute",
    top: -4,
    insetInlineStart: 14,
    boxSizing: "border-box",
    minWidth: 17,
    height: 17,
    paddingInline: 4,
    borderRadius: 999,
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: "#FFFFFF",
    backgroundColor: "#1C1C1F",
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: 600,
    lineHeight: "14px",
    textAlign: "center",
    fontVariantNumeric: "tabular-nums",
  },
  label: { fontSize: 10, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "100%" },
})
