"use client"

import * as stylex from "@stylexjs/stylex"

import type { TabsProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Dialplan's segmented pills: a gray track with 3px of padding, the picked option lifted to a white pill
 * in medium ink, the rest muted and tinted white on hover. "m" is 34px (44 on phones), "s" 28px (40);
 * `stretch` shares the row and sits at 32px (40). Counts are not drawn in this look.
 */
export function Tabs({ items, value, onChange, label, stretch = false, size = "m" }: TabsProps) {
  return (
    <div role="tablist" aria-label={label} {...stylex.props(s.track, stretch && s.trackFill)}>
      {items.map((o) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            role="tab"
            aria-selected={on}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.id)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return
              e.preventDefault()
              const i = items.findIndex((x) => x.id === o.id)
              const next = items[(i + (e.key === "ArrowRight" ? 1 : items.length - 1)) % items.length]
              onChange(next.id)
              const list = e.currentTarget.parentElement
              requestAnimationFrame(() => list?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus())
            }}
            {...stylex.props(s.pill, size === "s" && s.sm, stretch && s.fill, on && s.on)}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

const s = stylex.create({
  track: {
    display: "flex",
    gap: 2,
    flexWrap: "nowrap",
    minWidth: 0,
    padding: 3,
    borderRadius: 999,
    backgroundColor: "#ECECEB",
    width: "fit-content",
    maxWidth: "100%",
    overflowX: "auto",
    scrollbarWidth: "none",
  },
  trackFill: { width: "100%" },
  pill: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    whiteSpace: "nowrap",
    height: { default: 34, [PHONE]: 44 },
    paddingInline: 16,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,0.82)" },
    color: "#6B6B68",
    fontFamily: "inherit",
    fontSize: 14,
    transitionProperty: "background-color, color, transform",
    transitionDuration: "140ms",
    ":active": { transform: "scale(0.97)" },
    outline: { default: "none", ":focus-visible": "2px solid #232322" },
    outlineOffset: -2,
  },
  sm: { height: { default: 28, [PHONE]: 40 }, paddingInline: { default: 12, [PHONE]: 14 }, fontSize: { default: 13, [PHONE]: 14 } },
  fill: { flex: "1 1 0", minWidth: 0, height: { default: 32, [PHONE]: 40 }, paddingInline: 8 },
  on: { backgroundColor: { default: "#FFFFFF", ":hover": "#FFFFFF" }, color: "#232322", fontWeight: 500 },
})
