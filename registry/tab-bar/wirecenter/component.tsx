"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"

import type { TabBarProps } from "../_contract"

/*
 * Night phone dock over a photo: the tabs as icons in a smoked pill with one hairline, the open page in a
 * lit circle. Beside it, a live pill for the one number that stops service (e.g. days of balance left),
 * read as a row of dots lit while it lasts: the lit ones cool from green to amber to orange, the rest
 * ring in coral. Pressing the pill calls onAction. The round `action` has no place in this dock.
 */
const RAMP = ["#178F5E", "#B87A00", "#D2561F"] as const
const OUT = "#D23B2E"

function mix(a: string, b: string, t: number) {
  const n = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16)
  return `rgb(${[0, 1, 2].map((i) => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t)).join(",")})`
}

/** Color for lit dot i of n along the three-stop ramp. */
function rampAt(i: number, n: number) {
  const t = n <= 1 ? 1 : i / (n - 1)
  return t <= 0.5 ? mix(RAMP[0], RAMP[1], t * 2) : mix(RAMP[1], RAMP[2], (t - 0.5) * 2)
}

export function TabBar({ items, activeId, onSelect, onAction, status }: TabBarProps) {
  const slots = status?.slots ?? 7
  const lit = status ? Math.max(0, Math.min(slots, Math.round(status.value))) : 0
  return (
    <nav aria-label="Tabs" {...stylex.props(styles.tabs)}>
      <ul {...stylex.props(styles.dock)}>
        {items.map((it) => {
          const on = it.id === activeId
          return (
            <li key={it.id} {...stylex.props(styles.li)}>
              <button
                type="button"
                aria-current={on ? "page" : undefined}
                aria-label={it.badge ? `${it.label}, ${it.badge} new` : it.label}
                title={it.label}
                onClick={() => onSelect?.(it.id)}
                {...stylex.props(styles.tab, on && styles.tabOn)}
              >
                <HugeiconsIcon icon={it.icon} size={21} strokeWidth={1.6} aria-hidden />
              </button>
            </li>
          )
        })}
      </ul>
      {status ? (
        <button
          type="button"
          onClick={onAction}
          aria-label={`${status.value} ${status.label}${status.detail ? ` (${status.detail})` : ""}`}
          {...stylex.props(styles.live)}
        >
          <span {...stylex.props(styles.liveCol)}>
            <span {...stylex.props(styles.liveTop)}>
              <b {...stylex.props(styles.liveDays)}>{status.value}</b> {status.label}
            </span>
            <span aria-hidden {...stylex.props(styles.week)}>
              {Array.from({ length: slots }, (_, i) =>
                i < lit ? (
                  <span key={i} {...stylex.props(styles.day, styles.dayFill(rampAt(i, lit)))} />
                ) : (
                  <span key={i} {...stylex.props(styles.day, styles.dayOut, styles.dayRing(OUT))} />
                ),
              )}
            </span>
          </span>
          {status.detail ? (
            <span aria-hidden {...stylex.props(styles.liveBal)}>
              {status.detail}
            </span>
          ) : null}
        </button>
      ) : null}
    </nav>
  )
}

const styles = stylex.create({
  tabs: { display: "flex", alignItems: "center", gap: 8, minWidth: 0, color: "#F3F5F6", fontFamily: "inherit" },
  dock: {
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    gap: 2,
    margin: 0,
    padding: 5,
    listStyle: "none",
    borderRadius: 999,
    backgroundColor: "rgba(20,28,40,.45)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.14)",
  },
  li: { display: "flex" },
  tab: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    width: 44,
    height: 44,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    color: "#F3F5F6",
    opacity: 0.8,
    cursor: "pointer",
    outlineColor: "#FFFFFF",
    outlineOffset: 2,
  },
  tabOn: {
    opacity: 1,
    backgroundColor: { default: "rgba(243,245,246,.92)", ":hover": "rgba(255,255,255,.98)" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    color: "#10161A",
  },
  live: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    flexGrow: 1,
    minWidth: 0,
    height: 56,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingInline: 16,
    borderRadius: 999,
    backgroundColor: { default: "rgba(243,245,246,.92)", ":hover": "rgba(255,255,255,.98)" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    color: "#10161A",
    font: "inherit",
    outlineColor: "#FFFFFF",
    outlineOffset: 2,
    transition: "transform 140ms",
    transform: { default: null, ":active": "scale(.97)" },
  },
  liveCol: { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 5, minWidth: 0 },
  liveBal: {
    display: { default: "none", "@media (min-width: 420px)": "block" },
    fontSize: 13,
    fontWeight: 600,
    opacity: 0.7,
    whiteSpace: "nowrap",
    fontVariantNumeric: "tabular-nums",
  },
  liveTop: { fontSize: 12, lineHeight: 1, whiteSpace: "nowrap", opacity: 0.85 },
  liveDays: { fontSize: 15, fontWeight: 700, opacity: 1 },
  week: { display: "flex", gap: 4 },
  day: { width: 7, height: 7, boxSizing: "border-box", borderRadius: 999 },
  dayFill: (c: string) => ({ backgroundColor: c }),
  dayOut: { backgroundColor: "transparent", borderWidth: 1.5, borderStyle: "solid" },
  dayRing: (c: string) => ({ borderColor: c }),
})
