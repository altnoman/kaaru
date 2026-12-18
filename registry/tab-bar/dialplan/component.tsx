"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"

import type { TabBarProps } from "../_contract"

/*
 * A floating frosted capsule of tabs near the bottom edge: each tab an icon over a tiny gray label,
 * and the current one opened into a white pill with its icon and label side by side. Flat, with a
 * white hairline rim; no shadow. Pin it 16px in from the sides near the bottom edge in the app.
 */
export function TabBar({ items, activeId, onSelect }: TabBarProps) {
  return (
    <nav aria-label="Tabs" {...stylex.props(s.bar)}>
      {items.map((t) =>
        t.id === activeId ? (
          <a key={t.id} href="#main" aria-current="page" onClick={() => onSelect?.(t.id)} {...stylex.props(s.live)}>
            <HugeiconsIcon icon={t.icon} size={20} strokeWidth={1.6} aria-hidden />
            <span>{t.label}</span>
          </a>
        ) : (
          <button
            key={t.id}
            type="button"
            aria-label={t.badge ? `${t.label}, ${t.badge} new` : t.label}
            onClick={() => onSelect?.(t.id)}
            {...stylex.props(s.tab)}
          >
            <HugeiconsIcon icon={t.icon} size={20} strokeWidth={1.6} aria-hidden />
            <span {...stylex.props(s.label)}>{t.label}</span>
          </button>
        ),
      )}
    </nav>
  )
}

const s = stylex.create({
  bar: {
    position: "relative",
    zIndex: 35,
    boxSizing: "border-box",
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 4,
    padding: 6,
    borderRadius: 999,
    backgroundColor: "rgba(232,232,231,0.78)",
    backdropFilter: "blur(24px) saturate(1.4)",
    WebkitBackdropFilter: "blur(24px) saturate(1.4)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,0.7)",
    fontFamily: "inherit",
  },
  live: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    height: 52,
    paddingInline: 18,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    color: "#232322",
    fontSize: 15,
    fontWeight: 500,
    flexShrink: 0,
    textDecoration: "none",
  },
  tab: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    fontFamily: "inherit",
    display: "grid",
    placeItems: "center",
    alignContent: "center",
    gap: 2,
    flex: "1 1 0",
    minWidth: 44,
    height: 52,
    borderRadius: 999,
    color: "#6B6B68",
    cursor: "pointer",
  },
  label: { fontSize: 10, lineHeight: 1 },
})
