"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"

import type { TabBarProps } from "../_contract"

const REDUCED = "@media (prefers-reduced-motion: reduce)"

/**
 * A round glass bead in pink-into-orchid for the page's main action, then a frosted gray capsule of
 * tabs: a glyph over a small label, the current tab a near-white pill that takes a little more room.
 */
export function TabBar({ items, activeId, onSelect, action, onAction }: TabBarProps) {
  return (
    <nav aria-label="Tabs" {...stylex.props(s.bar)}>
      {action && (
        <button type="button" aria-label={action.label} onClick={onAction} {...stylex.props(s.bead, s.focus)}>
          <HugeiconsIcon icon={action.icon} size={22} strokeWidth={1.6} aria-hidden />
        </button>
      )}
      <div {...stylex.props(s.capsule)}>
        {items.map((it) => {
          const on = it.id === activeId
          return (
            <button
              key={it.id}
              type="button"
              aria-current={on ? "page" : undefined}
              onClick={() => onSelect?.(it.id)}
              {...stylex.props(s.tab, on && s.tabOn, s.focus)}
            >
              <HugeiconsIcon icon={it.icon} size={20} strokeWidth={1.6} aria-hidden />
              <span {...stylex.props(s.tabLabel)}>{it.label}</span>
              {it.badge ? <span {...stylex.props(s.sr)}>, {it.badge} new</span> : null}
            </button>
          )
        })}
      </div>
    </nav>
  )
}

const s = stylex.create({
  bar: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    maxWidth: 520,
    marginInline: "auto",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
  },
  focus: {
    outlineColor: "#A673EE",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  bead: {
    flexShrink: 0,
    // No border at all: a browser's default button border shows as a black ring.
    borderWidth: 0,
    borderStyle: "none",
    width: 60,
    height: 60,
    display: "grid",
    placeItems: "center",
    margin: 0,
    paddingBlock: 1,
    paddingInline: 6,
    borderRadius: 999,
    position: "relative",
    // A glass bead over the pink-into-orchid body: a hard highlight top left, a sheen across the
    // top, light caught at the bottom edge.
    backgroundColor: "transparent",
    backgroundImage: [
      "radial-gradient(34% 26% at 32% 20%, rgba(255, 255, 255, 0.9) 0%, rgba(255, 255, 255, 0) 100%)",
      "linear-gradient(180deg, rgba(255, 255, 255, 0.38) 0%, rgba(255, 255, 255, 0) 46%)",
      "radial-gradient(70% 36% at 50% 100%, rgba(255, 255, 255, 0.5) 0%, rgba(255, 255, 255, 0) 100%)",
      "linear-gradient(150deg, #FFD0E8 0%, #F48ACB 50%, #B98AF7 100%)",
    ].join(", "),
    backdropFilter: "blur(18px) saturate(170%)",
    WebkitBackdropFilter: "blur(18px) saturate(170%)",
    color: "#0E0E0C",
    font: "inherit",
    cursor: "pointer",
    transform: { default: null, ":active": "scale(0.95)" },
    transitionProperty: "transform",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
    // On the pink a dark stop would read as a border: the rim is light only.
    "::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage:
        "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.45) 35%, rgba(255, 255, 255, 0.12) 60%, rgba(255, 255, 255, 0.5) 100%)",
      maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
      maskClip: "content-box, border-box",
      maskOrigin: "content-box, border-box",
      maskComposite: "exclude",
      pointerEvents: "none",
    },
  },
  capsule: {
    flexGrow: 1,
    minWidth: 0,
    height: 60,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 4,
    borderRadius: 999,
    backgroundColor: "rgba(214, 213, 207, 0.62)",
    backdropFilter: "saturate(1.6) blur(20px)",
    WebkitBackdropFilter: "saturate(1.6) blur(20px)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,0.55)",
  },
  tab: {
    flexGrow: 1,
    minWidth: 44,
    height: 52,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
    margin: 0,
    padding: 0,
    borderWidth: 0,
    borderStyle: "none",
    borderRadius: 999,
    backgroundColor: "transparent",
    color: "#3A3A35",
    font: "inherit",
    cursor: "pointer",
  },
  tabOn: { flexGrow: 1.4, backgroundColor: "#FCFCFA", color: "#0E0E0C" },
  // A label wider than its tab ends in an ellipsis instead of running into the next tab.
  // The clip box gets a little room above and below so descenders aren't cut.
  tabLabel: { maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", paddingBlock: 3, marginBlock: -3, fontSize: 10, fontWeight: 500, lineHeight: 1 },
  sr: {
    position: "absolute",
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    whiteSpace: "nowrap",
    borderWidth: 0,
  },
})
