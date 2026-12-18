"use client"

import { useCallback, useEffect, useId, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, MoreHorizontalIcon, Tick02Icon } from "@hugeicons/core-free-icons"

import type { MenuProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Dialplan's menu: a compact popover 6px under its trigger, nearly opaque white over a 20px blur with one
 * hairline and 14px corners. 36px rows with 10px corners tint pale gray on hover and focus, an optional
 * glyph, a muted detail line, and a check on the pick; rows grow to 44px at 15px on phones. The trigger is
 * the look's gray round button (white on "glass", pale on "tile") or, with text, its gray pill.
 * Arrow keys move and wrap, Escape closes, focus returns to the trigger.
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
  const wrap = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const opener = useRef<HTMLElement | null>(null)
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
  const refocus = () => (btn.current ?? opener.current)?.focus()

  useEffect(() => {
    if (!open) return
    const active = document.activeElement as HTMLElement | null
    if (!panel.current?.contains(active)) opener.current = active
    panel.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus()
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      const inside = [wrap.current, panel.current, btn.current ? null : opener.current].some((el) => el?.contains(t))
      if (!inside) latest.current(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        latest.current(false)
        ;(btn.current ?? opener.current)?.focus()
      }
      if ((e.key === "ArrowDown" || e.key === "ArrowUp") && panel.current?.contains(document.activeElement)) {
        e.preventDefault()
        const all = [...(panel.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])]
        const i = all.indexOf(document.activeElement as HTMLElement)
        all[(i + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length]?.focus()
      }
    }
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const toggle = () => setOpen(!open)
  const name = triggerLabel ?? label
  const triggerA11y = {
    ref: btn,
    type: "button" as const,
    "aria-haspopup": "menu" as const,
    "aria-expanded": open,
    "aria-controls": open ? id : undefined,
    onClick: toggle,
  }

  let trigger: React.ReactNode = null
  if (renderTrigger) trigger = renderTrigger({ open, toggle, ref: btn, id })
  else if (iconOnly || (triggerIcon && !triggerLabel)) {
    trigger = (
      <button {...triggerA11y} aria-label={name} title={name} {...stylex.props(s.round, tone === "glass" && s.roundPanel, tone === "tile" && s.roundWell)}>
        <HugeiconsIcon icon={triggerIcon ?? MoreHorizontalIcon} size={18} strokeWidth={1.6} aria-hidden />
      </button>
    )
  } else if (triggerLabel) {
    trigger = (
      <button {...triggerA11y} {...stylex.props(s.quiet, tone === "glass" && s.roundPanel, tone === "tile" && s.roundWell)}>
        {triggerIcon && <HugeiconsIcon icon={triggerIcon} size={16} strokeWidth={1.6} aria-hidden />}
        {triggerLabel}
        {chevron && <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={1.6} aria-hidden />}
      </button>
    )
  }

  return (
    <div ref={wrap} {...stylex.props(s.wrap)}>
      {trigger}
      {open && (
        <div ref={panel} id={id} role="menu" aria-label={label} tabIndex={-1} {...stylex.props(s.menu, align === "start" && s.left)}>
          {items.map((it) => (
            <button
              key={it.id}
              type="button"
              role={it.checked === undefined ? "menuitem" : "menuitemradio"}
              aria-checked={it.checked}
              onClick={() => {
                latest.current(false)
                refocus()
                onPick?.(it.id)
              }}
              {...stylex.props(s.item)}
            >
              {it.icon && <HugeiconsIcon icon={it.icon} size={16} strokeWidth={1.6} aria-hidden />}
              <span {...stylex.props(s.itemLabel)}>
                {it.label}
                {it.detail && <span {...stylex.props(s.itemDetail)}>{it.detail}</span>}
              </span>
              {it.checked && <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={1.6} aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const s = stylex.create({
  wrap: { position: "relative", display: "inline-block" },
  round: {
    appearance: "none",
    borderWidth: 0,
    padding: 0,
    cursor: "pointer",
    display: "inline-grid",
    placeItems: "center",
    flexShrink: 0,
    width: { default: 36, [PHONE]: 44 },
    height: { default: 36, [PHONE]: 44 },
    borderRadius: 999,
    backgroundColor: { default: "#ECECEB", ":hover": "#E2E2E1" },
    color: "#232322",
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
    ":active": { transform: "scale(0.97)" },
    outline: { default: "none", ":focus-visible": "2px solid #232322" },
    outlineOffset: 2,
  },
  roundPanel: { backgroundColor: { default: "#FFFFFF", ":hover": "#F4F4F3" } },
  roundWell: { backgroundColor: { default: "#F4F4F3", ":hover": "#ECECEB" } },
  quiet: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: { default: 34, [PHONE]: 44 },
    paddingInline: { default: 14, [PHONE]: 16 },
    borderRadius: 999,
    backgroundColor: { default: "#ECECEB", ":hover": "#E2E2E1" },
    color: "#232322",
    fontFamily: "inherit",
    fontSize: { default: 13, [PHONE]: 14 },
    whiteSpace: "nowrap",
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
    ":active": { transform: "scale(0.97)" },
    outline: { default: "none", ":focus-visible": "2px solid #232322" },
    outlineOffset: 2,
  },
  menu: {
    boxSizing: "border-box",
    position: "absolute",
    top: "calc(100% + 6px)",
    right: 0,
    zIndex: 40,
    minWidth: 220,
    padding: 6,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.96)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(0,0,0,0.07)",
    outline: "none",
    display: "grid",
  },
  left: { right: "auto", left: 0 },
  item: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 10,
    width: "100%",
    minHeight: { default: 36, [PHONE]: 44 },
    paddingInline: 10,
    borderRadius: 10,
    backgroundColor: { default: "transparent", ":hover": "#F4F4F3", ":focus-visible": "#F4F4F3" },
    outline: "none",
    color: "#232322",
    fontFamily: "inherit",
    fontSize: { default: 13, [PHONE]: 15 },
    textAlign: "left",
  },
  itemLabel: { flex: "1 1 auto", display: "grid", gap: 1, paddingBlock: 6 },
  itemDetail: { fontSize: 12, color: "#6B6B68" },
})
