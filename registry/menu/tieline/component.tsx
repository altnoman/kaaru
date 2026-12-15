"use client"

import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, MoreHorizontalIcon, Tick02Icon } from "@hugeicons/core-free-icons"

import type { MenuProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"

/**
 * An anchored menu on desktop and an action sheet on the phone: a near-white panel with one hairline
 * hangs 6px under the trigger; under 861px it rises from the bottom edge over a dim scrim, titled by
 * the menu's label. Arrow keys move and wrap, Escape closes and returns focus to the trigger.
 */
export function Menu({
  label,
  items,
  onPick,
  align = "end",
  triggerLabel,
  triggerIcon,
  iconOnly = false,
  chevron = false,
  renderTrigger,
  open: openProp,
  onOpenChange,
}: MenuProps) {
  const [inner, setInner] = useState(false)
  const controlled = openProp !== undefined
  const open = controlled ? openProp : inner
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  // With no trigger of its own (controlled from outside), focus goes back to whatever opened it.
  const opener = useRef<HTMLElement | null>(null)
  // A menu mounted already open (a static preview) doesn't pull focus into itself until it has closed once.
  const startedOpen = useRef(open)
  const id = useId()

  const setOpen = useCallback(
    (v: boolean) => {
      if (!controlled) setInner(v)
      onOpenChange?.(v)
    },
    [controlled, onOpenChange],
  )
  const latest = useRef(setOpen)
  useEffect(() => {
    latest.current = setOpen
  })
  const close = useCallback(() => latest.current(false), [])
  const refocus = () => (btn.current ?? opener.current)?.focus()

  // Closes when a pointer goes down outside the trigger and the panel.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      const inside = [btn.current, panel.current, btn.current ? null : opener.current].some((el) => el?.contains(t))
      if (!inside) close()
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open, close])

  useEffect(() => {
    if (!open) {
      startedOpen.current = false
      return
    }
    const active = document.activeElement as HTMLElement | null
    if (!panel.current?.contains(active)) opener.current = active
    if (!startedOpen.current) panel.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus()
    // Keys belong to the menu while focus is in it or on its opener. Opened by hand, the menu also
    // takes them when focus has dropped to the page (a click on the panel's padding).
    const owns = () => {
      const a = document.activeElement
      if (a === document.body) return !startedOpen.current
      return a === btn.current || (btn.current === null && a === opener.current) || !!panel.current?.contains(a)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const back = owns()
        latest.current(false)
        if (back) (btn.current ?? opener.current)?.focus()
      }
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && owns()) {
        e.preventDefault()
        const all = [...(panel.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])]
        const i = all.indexOf(document.activeElement as HTMLElement)
        all[(i + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length]?.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  const toggle = () => setOpen(!open)
  const name = triggerLabel ?? label
  const triggerProps = {
    ref: btn,
    type: "button" as const,
    "aria-haspopup": "menu" as const,
    "aria-expanded": open,
    "aria-controls": open ? id : undefined,
    onClick: toggle,
  }

  let trigger: ReactNode = null
  if (renderTrigger) trigger = renderTrigger({ open, toggle, ref: btn, id })
  else if (iconOnly)
    trigger = (
      <button {...triggerProps} aria-label={name} title={name} {...stylex.props(s.round, s.focus)}>
        <HugeiconsIcon icon={triggerIcon ?? MoreHorizontalIcon} size={18} strokeWidth={1.6} aria-hidden />
      </button>
    )
  else if (triggerLabel !== undefined || triggerIcon)
    trigger = (
      <button {...triggerProps} aria-label={triggerLabel === undefined ? label : undefined} {...stylex.props(s.pill, s.focus)}>
        {triggerIcon && <HugeiconsIcon icon={triggerIcon} size={16} strokeWidth={1.6} aria-hidden />}
        {triggerLabel !== undefined && <span>{triggerLabel}</span>}
        {chevron && <HugeiconsIcon icon={ArrowDown01Icon} size={14} strokeWidth={1.6} aria-hidden />}
      </button>
    )

  return (
    <div {...stylex.props(s.wrap)}>
      {trigger}
      {open && (
        <>
          <div aria-hidden onClick={close} {...stylex.props(s.scrim)} />
          <div ref={panel} id={id} role="menu" aria-label={label} {...stylex.props(s.panel, align === "start" ? s.start : s.end)}>
            <p aria-hidden {...stylex.props(s.sheetTitle)}>
              {label}
            </p>
            {items.map((it) => (
              <button
                key={it.id}
                type="button"
                role={it.checked === undefined ? "menuitem" : "menuitemradio"}
                aria-checked={it.checked}
                onClick={() => {
                  setOpen(false)
                  refocus()
                  onPick?.(it.id)
                }}
                {...stylex.props(s.item, s.focus)}
              >
                {it.icon && (
                  <span {...stylex.props(s.icon)}>
                    <HugeiconsIcon icon={it.icon} size={16} strokeWidth={1.6} aria-hidden />
                  </span>
                )}
                <span {...stylex.props(s.text)}>
                  <span>{it.label}</span>
                  {it.detail && <span {...stylex.props(s.detail)}>{it.detail}</span>}
                </span>
                {it.checked && <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={1.6} aria-hidden />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

const pop = stylex.keyframes({ from: { opacity: 0, transform: "translateY(-4px)" }, to: { opacity: 1, transform: "none" } })
const up = stylex.keyframes({ from: { transform: "translateY(100%)" }, to: { transform: "none" } })

const s = stylex.create({
  wrap: {
    position: "relative",
    display: "inline-flex",
    color: "#0E0E0C",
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
  scrim: { display: { default: "none", [PHONE]: "block" }, position: "fixed", inset: 0, backgroundColor: "rgba(14, 14, 12, 0.32)", zIndex: 69 },
  panel: {
    zIndex: 70,
    display: "grid",
    gap: 2,
    padding: 6,
    backgroundColor: "#FCFCFA",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    position: { default: "absolute", [PHONE]: "fixed" },
    top: { default: "calc(100% + 6px)", [PHONE]: "auto" },
    bottom: { default: "auto", [PHONE]: 0 },
    minWidth: { default: 240, [PHONE]: 0 },
    borderRadius: { default: "14px", [PHONE]: "28px 28px 0 0" },
    paddingBottom: { default: 6, [PHONE]: "calc(12px + env(safe-area-inset-bottom))" },
    animationName: { default: pop, [PHONE]: up },
    animationDuration: { default: "240ms", [REDUCED]: "0.01ms" },
    animationTimingFunction: "cubic-bezier(.32,.72,0,1)",
  },
  start: { left: 0, right: { default: "auto", [PHONE]: 0 } },
  end: { right: 0, left: { default: "auto", [PHONE]: 0 } },
  sheetTitle: {
    display: { default: "none", [PHONE]: "block" },
    margin: 0,
    paddingInline: 12,
    paddingTop: 10,
    paddingBottom: 6,
    fontSize: 13,
    color: "#6B6A64",
  },
  item: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    minHeight: { default: 40, [PHONE]: 50 },
    margin: 0,
    paddingBlock: 1,
    paddingInline: 10,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: { default: "transparent", ":hover": "#F0EFEA", ":focus-visible": "#F0EFEA" },
    color: "#0E0E0C",
    font: "inherit",
    fontSize: { default: 14, [PHONE]: 16 },
    textAlign: "left",
    cursor: "pointer",
  },
  icon: { width: 28, height: 28, display: "grid", placeItems: "center", borderRadius: 8, backgroundColor: "#F0EFEA" },
  text: { flexGrow: 1, display: "grid" },
  detail: { fontSize: 12, color: "#6B6A64" },

  // The trigger looks the source draws menus from: a quiet pill (filters) and a round ghost (a row's ⋯).
  pill: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: { default: 40, [PHONE]: 44 },
    margin: 0,
    paddingBlock: 1,
    paddingInline: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    backgroundColor: { default: "#FCFCFA", ":hover": "#F0EFEA" },
    color: "#0E0E0C",
    font: "inherit",
    fontSize: 13,
    whiteSpace: "nowrap",
    cursor: "pointer",
    transform: { default: null, ":active": "scale(0.97)" },
  },
  round: {
    flexShrink: 0,
    width: { default: 40, [PHONE]: 44 },
    height: { default: 40, [PHONE]: 44 },
    display: "inline-grid",
    placeItems: "center",
    margin: 0,
    paddingBlock: 1,
    paddingInline: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    backgroundColor: { default: "transparent", ":hover": "#F0EFEA" },
    color: "#0E0E0C",
    font: "inherit",
    cursor: "pointer",
    transitionProperty: "background-color, transform",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
    transform: { default: null, ":active": "scale(0.97)" },
  },
})
