"use client"

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react"
import { usePathname } from "next/navigation"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

const REDUCED = "@media (prefers-reduced-motion: reduce)"

/** The two files agents read. Both open as raw text; the MCP setup page is a top-level link. */
export const AGENT_FILES = [
  { href: "/llms.txt", label: "llms.txt", note: "The whole catalog as one text file." },
  { href: "/registry.json", label: "registry.json", note: "Props, tags and add commands, as JSON." },
] as const

// Hover opens the menu for a mouse after a short pause, and leaving closes it after a longer one,
// so passing over the button or slipping off the panel's edge doesn't flicker it.
const OPEN_DELAY = 80
const CLOSE_DELAY = 200

/**
 * "For agents" in the top bar: one button that opens a small menu with the two machine-readable
 * files, instead of two more links in the bar.
 */
export function AgentsMenu() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const openedByHoverAt = useRef(0)
  const panelId = useId()

  const later = (fn: () => void, ms: number) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(fn, ms)
  }

  useEffect(() => () => window.clearTimeout(timer.current), [])
  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false)
    }
    // Esc closes it from anywhere, so a panel hover opened can be dismissed without the mouse.
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return
      setOpen(false)
      if (wrap.current?.contains(document.activeElement)) trigger.current?.focus()
    }
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const items = () => Array.from(wrap.current?.querySelectorAll<HTMLElement>("[data-agent-link]") ?? [])

  const focusItem = (i: number) => {
    const list = items()
    if (!list.length) return
    list[(i + list.length) % list.length].focus()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
    // The keyboard has it now: a close the mouse scheduled no longer applies.
    window.clearTimeout(timer.current)
    const list = items()
    const at = list.indexOf(document.activeElement as HTMLElement)
    if (at === -1 && document.activeElement !== trigger.current) return
    e.preventDefault()
    if (!open) {
      setOpen(true)
      // The panel is visible on the next paint; focus the first or last link then.
      window.setTimeout(() => focusItem(e.key === "ArrowDown" ? 0 : -1), 0)
      return
    }
    focusItem(at === -1 ? (e.key === "ArrowDown" ? 0 : -1) : at + (e.key === "ArrowDown" ? 1 : -1))
  }

  return (
    <div
      ref={wrap}
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return
        later(() => {
          openedByHoverAt.current = Date.now()
          setOpen(true)
        }, OPEN_DELAY)
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return
        // Not while keyboard focus is in the menu: hiding the panel would drop it.
        later(() => {
          if (!wrap.current?.contains(document.activeElement)) setOpen(false)
        }, CLOSE_DELAY)
      }}
      onBlur={(e) => {
        // Tabbing out of the last link, or anywhere else, closes it.
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false)
      }}
      onKeyDown={onKeyDown}
      {...stylex.props(styles.wrap)}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          window.clearTimeout(timer.current)
          // A click right after hover opened it means "open", not "close again".
          if (open && Date.now() - openedByHoverAt.current < 500) return
          setOpen((o) => !o)
        }}
        data-hover-item=""
        {...stylex.props(styles.trigger, open && styles.triggerOn)}
      >
        For agents
        <HugeiconsIcon icon={ArrowDown01Icon} size={14} strokeWidth={1.8} {...stylex.props(styles.chevron, open && styles.chevronOpen)} />
      </button>

      <div id={panelId} {...stylex.props(styles.panel, open && styles.panelOpen)}>
        <ul data-hover-group="" {...stylex.props(styles.list)}>
          {AGENT_FILES.map((l) => (
            <li key={l.href}>
              <a href={l.href} data-agent-link data-hover-item="" onClick={() => setOpen(false)} {...stylex.props(styles.item)}>
                <span {...stylex.props(styles.row)}>
                  <span {...stylex.props(styles.label)}>{l.label}</span>
                  <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} strokeWidth={1.7} {...stylex.props(styles.arrow)} />
                </span>
                <span {...stylex.props(styles.note)}>{l.note}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

const styles = stylex.create({
  wrap: { position: "relative", marginRight: 4 },
  trigger: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 36,
    paddingLeft: 13,
    paddingRight: 11,
    borderWidth: 0,
    borderRadius: 999,
    // No hover fill of its own: the flying highlight (components/flying-hover.tsx) is the hover.
    backgroundColor: "transparent",
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 14,
    fontWeight: 500,
    whiteSpace: "nowrap",
    cursor: "pointer",
    transitionProperty: "background-color",
    transitionDuration: "120ms",
  },
  // One step stronger than the flying hover, as in the top bar's section links.
  triggerOn: { backgroundColor: "var(--k-tint)" },
  chevron: {
    color: "var(--k-muted)",
    transitionProperty: "transform",
    transitionDuration: { default: "160ms", [REDUCED]: "0s" },
  },
  chevronOpen: { transform: "rotate(180deg)" },
  // A plain panel: one hairline, no shadow, so it reads as part of the bar it drops from.
  panel: {
    position: "absolute",
    top: "calc(100% + 12px)",
    right: 0,
    zIndex: 30,
    width: 300,
    padding: 6,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 18,
    backgroundColor: "var(--k-canvas)",
    opacity: 0,
    transform: { default: "translateY(-4px)", [REDUCED]: "none" },
    visibility: "hidden",
    pointerEvents: "none",
    transitionProperty: "opacity, transform, visibility",
    transitionDuration: "140ms",
    transitionTimingFunction: "ease-out",
    // The gap between button and panel still counts as inside, so the pointer can cross it.
    "::before": { content: '""', position: "absolute", left: 0, right: 0, top: -14, height: 14 },
  },
  // Opening shows the panel at once, so the first link can take focus from the keyboard; closing
  // keeps it visible while it fades.
  panelOpen: {
    opacity: 1,
    transform: "none",
    visibility: "visible",
    pointerEvents: "auto",
    transitionProperty: "opacity, transform",
  },
  list: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 2 },
  item: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    paddingBlock: 10,
    paddingInline: 12,
    borderRadius: 12,
    // Hover is the flying highlight (components/flying-hover.tsx); keyboard focus keeps a fill.
    backgroundColor: { default: "transparent", ":focus-visible": "var(--k-fill)" },
    color: "var(--k-text)",
    textDecoration: "none",
    outlineOffset: { default: 2, ":focus-visible": -2 },
  },
  row: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 },
  label: { fontFamily: "var(--font-mono), ui-monospace, monospace", fontSize: 13, lineHeight: "20px" },
  arrow: { flexShrink: 0, color: "var(--k-faint)" },
  note: { fontSize: 13, lineHeight: "18px", color: "var(--k-muted)" },
})
