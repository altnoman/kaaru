"use client"

import { useRef, type KeyboardEvent } from "react"
import * as stylex from "@stylexjs/stylex"

import type { TabsProps } from "../_contract"

/**
 * A segmented control on a near-white gray tray with a 2px inset. The chosen tab sits on white with
 * one hairline instead of a shadow and turns ink; the rest stay muted. Counts follow the label.
 */
export function Tabs({ items, value, onChange, label }: TabsProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const onKey = (e: KeyboardEvent, i: number) => {
    const last = items.length - 1
    const next = e.key === "ArrowRight" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : -1
    if (next < 0) return
    e.preventDefault()
    onChange(items[next].id)
    refs.current[next]?.focus()
  }

  return (
    <div role="tablist" aria-label={label} {...stylex.props(styles.group)}>
      {items.map((it, i) => {
        const on = it.id === value
        return (
          <button
            key={it.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(it.id)}
            onKeyDown={(e) => onKey(e, i)}
            {...stylex.props(styles.option, on && styles.on)}
          >
            {it.label}
            {it.count !== undefined ? <span {...stylex.props(styles.count, on && styles.countOn)}>{it.count.toLocaleString("en-US")}</span> : null}
          </button>
        )
      })}
    </div>
  )
}

const styles = stylex.create({
  group: {
    boxSizing: "border-box",
    display: "inline-flex",
    gap: 2,
    maxWidth: "100%",
    padding: 2,
    borderRadius: 10,
    backgroundColor: "#F7F7F8",
    overflowX: "auto",
    scrollbarWidth: "none",
    fontFamily: "inherit",
  },
  option: {
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    flexShrink: 0,
    height: 36,
    paddingBlock: 0,
    paddingInline: 12,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
    borderRadius: 6,
    backgroundColor: "transparent",
    color: { default: "#7A7A82", ":hover": "#1C1C1F" },
    font: "inherit",
    fontSize: 13,
    fontWeight: 600,
    whiteSpace: "nowrap",
    cursor: "pointer",
    outlineColor: "#1C1C1F",
    outlineOffset: 1,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  on: { backgroundColor: "#FFFFFF", borderColor: "#E3E3E6", color: { default: "#1C1C1F", ":hover": "#1C1C1F" } },
  count: { fontSize: 12, fontWeight: 500, color: "#7A7A82", fontVariantNumeric: "tabular-nums" },
  countOn: { color: "#4A4A50" },
})
