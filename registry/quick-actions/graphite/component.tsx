"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"

import type { QuickActionsProps } from "../_contract"

/**
 * A white card with 14px corners holding a list of shortcuts: each a 32px colored tile with a white
 * glyph, a 15px semibold name and a muted line under it, warming to a faint gray on hover.
 */
export function QuickActions({ title, subtitle, actions, onAction }: QuickActionsProps) {
  return (
    <section {...stylex.props(styles.panel)}>
      <header {...stylex.props(styles.head)}>
        <h2 {...stylex.props(styles.title)}>{title}</h2>
        <p {...stylex.props(styles.sub)}>{subtitle}</p>
      </header>
      <ul {...stylex.props(styles.list)}>
        {actions.map((a, i) => (
          <li key={a.id}>
            <button type="button" onClick={() => onAction?.(a.id)} {...stylex.props(styles.item)}>
              <span aria-hidden {...stylex.props(styles.tile, tints[`t${i % 5}` as keyof typeof tints])}>
                <HugeiconsIcon icon={a.icon} size={18} strokeWidth={2} />
              </span>
              <span {...stylex.props(styles.text)}>
                <span {...stylex.props(styles.name)}>{a.label}</span>
                {a.description ? <span {...stylex.props(styles.desc)}>{a.description}</span> : null}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** One tile color per shortcut, in order. White glyphs read on all five. */
const tints = stylex.create({
  t0: { backgroundColor: "#1A9CEB" },
  t1: { backgroundColor: "#14B46E" },
  t2: { backgroundColor: "#EE3D5B" },
  t3: { backgroundColor: "#5B5BF0" },
  t4: { backgroundColor: "#F08C1A" },
})

const styles = stylex.create({
  panel: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    width: "100%",
    minWidth: 0,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E3E3E6",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  head: { display: "flex", flexDirection: "column", gap: 2, paddingTop: 16, paddingInline: 16, paddingBottom: 8 },
  title: { margin: 0, fontSize: 15, fontWeight: 650, lineHeight: 1.3 },
  sub: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#7A7A82" },
  list: { listStyle: "none", margin: 0, paddingTop: 0, paddingInline: 8, paddingBottom: 8, display: "flex", flexDirection: "column", gap: 2 },
  item: {
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    gap: 12,
    width: "100%",
    padding: 8,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: { default: "transparent", ":hover": "#F7F7F8" },
    color: "#1C1C1F",
    font: "inherit",
    textAlign: "start",
    cursor: "pointer",
    outlineColor: "#1C1C1F",
    outlineOffset: -2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  tile: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 32,
    height: 32,
    flexShrink: 0,
    borderRadius: 8,
    color: "#FFFFFF",
  },
  text: { display: "flex", flexDirection: "column", flexGrow: 1, minWidth: 0 },
  name: { fontSize: 15, fontWeight: 600, lineHeight: 1.35 },
  desc: { fontSize: 12, lineHeight: 1.4, color: "#7A7A82", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
})
