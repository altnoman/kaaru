"use client"

import { useCallback, useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, Cancel01Icon, MoreHorizontalIcon, Tick02Icon } from "@hugeicons/core-free-icons"

import type { MenuProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Wirecenter's menu. Desktop: a panel with one hairline and a 24px blur, 6px under its trigger, 18px
 * corners, 44px rows that tint on hover and focus, a check on the pick. On white ("ghost") it is white;
 * on a tile or glass card over the night photo it is a dark smoked panel. Phone: a white bottom sheet
 * with a grabber (tap for the tall detent, drag down to close), the label as its title, a close
 * button and 56px option rows, the pick tinted. Arrow keys move and wrap, Escape closes, focus returns.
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
  tone = "ghost",
}: MenuProps) {
  const [inner, setInner] = useState(false)
  const controlled = openProp !== undefined
  const open = controlled ? openProp : inner
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)
  const startedOpen = useRef(open)
  const [large, setLarge] = useState(false)
  const [dy, setDy] = useState(0)
  const drag = useRef<{ y: number; id: number } | null>(null)
  const id = useId()
  const night = tone !== "ghost"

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
      setLarge(false)
      setDy(0)
      return
    }
    const active = document.activeElement as HTMLElement | null
    if (!panel.current?.contains(active)) opener.current = active
    if (!startedOpen.current) panel.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus()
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

  // The phone sheet's grabber: drag down past 90px to close.
  const grab = {
    onPointerDown: (e: ReactPointerEvent) => {
      drag.current = { y: e.clientY, id: e.pointerId }
      try {
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
      } catch {
        /* pointer already gone */
      }
    },
    onPointerMove: (e: ReactPointerEvent) => {
      if (drag.current?.id === e.pointerId) setDy(Math.max(0, e.clientY - drag.current.y))
    },
    onPointerUp: (e: ReactPointerEvent) => {
      if (drag.current?.id !== e.pointerId) return
      drag.current = null
      if (dy > 90) {
        close()
        refocus()
      } else setDy(0)
    },
    onPointerCancel: () => {
      drag.current = null
      setDy(0)
    },
  }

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
  const fill = tone === "tile" ? s.fillTile : tone === "glass" ? s.fillGlass : s.fillLight

  let trigger: ReactNode = null
  if (renderTrigger) trigger = renderTrigger({ open, toggle, ref: btn, id })
  else if (iconOnly)
    trigger = (
      <button {...triggerProps} aria-label={name} title={name} {...stylex.props(s.round, tone === "glass" ? s.fillGlassIcon : fill)}>
        <HugeiconsIcon icon={triggerIcon ?? MoreHorizontalIcon} size={18} strokeWidth={1.6} aria-hidden />
      </button>
    )
  else if (triggerLabel !== undefined || triggerIcon)
    trigger = (
      <button {...triggerProps} aria-label={triggerLabel === undefined ? label : undefined} {...stylex.props(s.pill, fill)}>
        {triggerIcon && <HugeiconsIcon icon={triggerIcon} size={16} strokeWidth={1.6} aria-hidden />}
        {triggerLabel !== undefined && <span>{triggerLabel}</span>}
        {chevron && <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={1.6} aria-hidden />}
      </button>
    )

  return (
    <div {...stylex.props(s.wrap)}>
      {trigger}
      {open && (
        <>
          <div
            aria-hidden
            onClick={() => {
              close()
              refocus()
            }}
            {...stylex.props(s.scrim)}
          />
          <div
            ref={panel}
            id={id}
            role="menu"
            aria-label={label}
            {...stylex.props(s.panel, night && s.panelNight, align === "start" ? s.start : s.end, large && s.large, s.drag(dy))}
          >
            <div {...stylex.props(s.grabZone)} {...grab}>
              <button
                type="button"
                tabIndex={-1}
                aria-label={large ? "Make the sheet smaller" : "Make the sheet larger"}
                onClick={() => setLarge((v) => !v)}
                {...stylex.props(s.grabber)}
              >
                <span {...stylex.props(s.grabBar)} />
              </button>
            </div>
            <div {...stylex.props(s.head)}>
              <p aria-hidden {...stylex.props(s.title)}>
                {label}
              </p>
              <button
                type="button"
                tabIndex={-1}
                aria-label="Close"
                onClick={() => {
                  close()
                  refocus()
                }}
                {...stylex.props(s.close)}
              >
                <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={1.6} aria-hidden />
              </button>
            </div>
            <div {...stylex.props(s.list)}>
              {items.map((it) => (
                <button
                  key={it.id}
                  type="button"
                  role={it.checked === undefined ? "menuitem" : "menuitemradio"}
                  aria-checked={it.checked}
                  tabIndex={-1}
                  onClick={() => {
                    setOpen(false)
                    refocus()
                    onPick?.(it.id)
                  }}
                  {...stylex.props(s.item, night && s.itemNight, it.checked && (night ? s.itemOnNight : s.itemOn))}
                >
                  {it.icon && (
                    <span {...stylex.props(s.icon)}>
                      <HugeiconsIcon icon={it.icon} size={16} strokeWidth={1.6} aria-hidden />
                    </span>
                  )}
                  <span {...stylex.props(s.texts)}>
                    <span {...stylex.props(s.name)}>{it.label}</span>
                    {it.detail && <span {...stylex.props(s.detail, night && s.detailNight)}>{it.detail}</span>}
                  </span>
                  {it.checked && (
                    <span {...stylex.props(s.check)}>
                      <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={1.6} aria-hidden />
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

const fadeIn = stylex.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } })
const fromBottom = stylex.keyframes({ from: { transform: "translateY(100%)" }, to: { transform: "none" } })

const s = stylex.create({
  wrap: { position: "relative", display: "inline-flex" },
  // Trigger: a 32px round button, or the 40px scope pill with its chevron.
  round: {
    appearance: "none",
    borderWidth: 0,
    padding: 0,
    cursor: "pointer",
    width: 32,
    height: 32,
    borderRadius: 999,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    position: "relative",
    transition: "background-color 140ms, transform 140ms",
    ":active": { transform: "scale(.95)" },
    "::after": { content: '""', position: "absolute", inset: -4 },
  },
  pill: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 40,
    paddingInline: 14,
    borderRadius: 999,
    fontFamily: "inherit",
    fontSize: 14,
    fontWeight: 600,
    whiteSpace: "nowrap",
    transition: "background-color 140ms",
  },
  fillLight: {
    backgroundColor: { default: "rgba(16,22,26,.05)", ":hover": "rgba(16,22,26,.09)" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    color: "#10161A",
  },
  // The top bar's controls over the night photo: a faint white tint.
  fillGlass: {
    backgroundColor: { default: "rgba(255,255,255,.08)", ":hover": "rgba(255,255,255,.14)" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    color: "#F3F5F6",
  },
  fillGlassIcon: {
    backgroundColor: { default: "rgba(255,255,255,.10)", ":hover": "rgba(255,255,255,.16)" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    color: "#F3F5F6",
  },
  fillTile: {
    backgroundColor: { default: "rgba(8,14,18,.28)", ":hover": "rgba(8,14,18,.40)" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    color: "#FFFFFF",
  },
  scrim: {
    display: { default: "none", [PHONE]: "block" },
    position: "fixed",
    inset: 0,
    zIndex: 79,
    backgroundColor: "rgba(16,22,26,.36)",
    animationName: fadeIn,
    animationDuration: "220ms",
  },
  panel: {
    zIndex: 80,
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    position: { default: "absolute", [PHONE]: "fixed" },
    top: { default: "calc(100% + 6px)", [PHONE]: "auto" },
    bottom: { default: "auto", [PHONE]: 0 },
    minWidth: { default: 220, [PHONE]: 0 },
    maxWidth: { default: "min(320px, calc(100vw - 32px))", [PHONE]: "none" },
    width: { default: "max-content", [PHONE]: "100%" },
    height: { default: "auto", [PHONE]: "62dvh" },
    padding: { default: 6, [PHONE]: 0 },
    borderRadius: { default: 18, [PHONE]: "28px 28px 0 0" },
    backgroundColor: "#FFFFFF",
    backdropFilter: { default: "blur(24px)", [PHONE]: "none" },
    WebkitBackdropFilter: { default: "blur(24px)", [PHONE]: "none" },
    borderWidth: { default: 1, [PHONE]: 0 },
    borderStyle: "solid",
    borderColor: "#E0E5E1",
    color: "#10161A",
    fontFamily: "var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif",
    lineHeight: 1.45,
    animationName: { default: "none", [PHONE]: fromBottom },
    animationDuration: "320ms",
    animationTimingFunction: "cubic-bezier(.32,.72,0,1)",
    transition: "height 320ms cubic-bezier(.32,.72,0,1)",
  },
  // Over the night photo the desktop panel is smoked glass; the phone sheet stays white.
  panelNight: {
    backgroundColor: { default: "rgba(34,42,50,.90)", [PHONE]: "#FFFFFF" },
    borderColor: "rgba(255,255,255,.14)",
    color: { default: "#F3F5F6", [PHONE]: "#10161A" },
  },
  start: { left: { default: 0, [PHONE]: 0 }, right: { default: "auto", [PHONE]: 0 } },
  end: { right: { default: 0, [PHONE]: 0 }, left: { default: "auto", [PHONE]: 0 } },
  large: { height: { default: "auto", [PHONE]: "min(92dvh, calc(100dvh - 10px))" } },
  drag: (dy: number) => ({ transform: dy ? `translateY(${dy}px)` : null }),
  grabZone: { display: { default: "none", [PHONE]: "flex" }, justifyContent: "center", touchAction: "none", paddingTop: 4 },
  grabber: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    cursor: "grab",
    width: 88,
    height: 28,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  grabBar: { width: 40, height: 5, borderRadius: 999, backgroundColor: "#E0E5E1" },
  head: {
    display: { default: "none", [PHONE]: "flex" },
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    paddingInline: 20,
    paddingTop: 6,
    paddingBottom: 12,
  },
  title: {
    margin: 0,
    fontFamily: "var(--font-urbanist), Urbanist, var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif",
    fontSize: 22,
    fontWeight: 600,
    letterSpacing: "-0.02em",
    lineHeight: 1.15,
  },
  close: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    width: 36,
    height: 36,
    flexShrink: 0,
    position: "relative",
    borderRadius: 999,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: { default: "rgba(16,22,26,.05)", ":hover": "rgba(16,22,26,.09)" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    color: "#10161A",
    "::after": { content: '""', position: "absolute", inset: -4 },
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: { default: 0, [PHONE]: 4 },
    flexGrow: 1,
    overflowY: { default: "visible", [PHONE]: "auto" },
    overscrollBehavior: "contain",
    paddingInline: { default: 0, [PHONE]: 20 },
    paddingBottom: { default: 0, [PHONE]: 20 },
  },
  item: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: { default: "transparent", ":hover": "#F1F4F1", ":focus-visible": "#F1F4F1" },
    outline: { default: null, ":focus-visible": "none" },
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: { default: 44, [PHONE]: 56 },
    paddingInline: { default: 12, [PHONE]: 14 },
    borderRadius: { default: 12, [PHONE]: 14 },
    textAlign: "left",
    fontFamily: "inherit",
    fontSize: { default: 14, [PHONE]: 15 },
    color: "inherit",
    flexShrink: 0,
  },
  itemNight: {
    backgroundColor: {
      default: "transparent",
      ":hover": { default: "rgba(255,255,255,.07)", [PHONE]: "#F1F4F1" },
      ":focus-visible": { default: "rgba(255,255,255,.07)", [PHONE]: "#F1F4F1" },
    },
  },
  // The phone sheet tints the pick; the desktop panel marks it with the check alone.
  itemOn: {
    backgroundColor: { default: "transparent", ":hover": "#F1F4F1", ":focus-visible": "#F1F4F1", [PHONE]: "#E7ECE8" },
  },
  itemOnNight: {
    backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,.07)", ":focus-visible": "rgba(255,255,255,.07)", [PHONE]: "#E7ECE8" },
  },
  icon: { display: "inline-flex", flexShrink: 0 },
  texts: { display: "flex", flexDirection: "column", gap: { default: 1, [PHONE]: 2 }, minWidth: 0, flexGrow: 1 },
  name: { fontWeight: { default: 400, [PHONE]: 600 } },
  detail: { fontSize: { default: 12, [PHONE]: 13 }, color: "#535C57" },
  detailNight: { color: { default: "#B7C0BB", [PHONE]: "#535C57" } },
  check: { display: "inline-flex", flexShrink: 0, transform: { default: null, [PHONE]: "scale(1.125)" } },
})
