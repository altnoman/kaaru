"use client"

import { useEffect, useId, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon, ComputerIcon, Globe02Icon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons"

import type { ThemeMode, Workspace, WorkspaceSwitcherProps } from "../_contract"

const MODES: { mode: ThemeMode; label: string; icon: typeof ComputerIcon }[] = [
  { mode: "system", label: "System", icon: ComputerIcon },
  { mode: "light", label: "Light", icon: Sun03Icon },
  { mode: "dark", label: "Dark", icon: Moon02Icon },
]

/**
 * A white bottom sheet with 16px top corners and a gray grabber over a dim scrim. A bold 20px title
 * with a close button, then every workspace as a row: a 32px colored tile with a white glyph, the
 * name in semibold and who it is for in small gray type. The current one sits on a gray fill. Under
 * a hairline, a labeled System / Light / Dark switch on a sunken track, and under another, one link.
 */
export function WorkspaceSwitcher({
  open,
  onOpenChange,
  title,
  workspaces,
  onSelect,
  settingsLabel,
  theme,
  onThemeChange,
  link,
  onLink,
  presentation = "modal",
}: WorkspaceSwitcherProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const modal = presentation === "modal"
  const [ownMode, setOwnMode] = useState<ThemeMode>(theme ?? "system")
  const mode = theme ?? ownMode

  useEffect(() => {
    if (!modal) return
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open, modal])

  const close = () => onOpenChange(false)
  const pick = (m: ThemeMode) => {
    setOwnMode(m)
    onThemeChange?.(m)
  }

  const content = (
    <div {...stylex.props(s.sheet, !modal && s.sheetInline)}>
      <span aria-hidden {...stylex.props(s.grabber)} />
      <div {...stylex.props(s.sheetHead)}>
        <h2 id={titleId} {...stylex.props(s.sheetTitle)}>
          {title}
        </h2>
        <button type="button" onClick={close} aria-label="Close" {...stylex.props(s.btn, s.iconBtn)}>
          <HugeiconsIcon icon={Cancel01Icon} size={18} aria-hidden />
        </button>
      </div>
      <ul {...stylex.props(s.wsList)}>
        {workspaces.map((w: Workspace) => (
          <li key={w.id}>
            <button
              type="button"
              aria-current={w.current ? "true" : undefined}
              onClick={() => {
                onSelect?.(w.id)
                close()
              }}
              {...stylex.props(s.btn, s.wsItem, w.current && s.wsOn)}
            >
              <span {...stylex.props(s.tile)} style={{ backgroundColor: w.color }}>
                <HugeiconsIcon icon={w.icon} size={18} strokeWidth={2} aria-hidden />
              </span>
              <span {...stylex.props(s.switchText)}>
                <span {...stylex.props(s.switchName)}>{w.name}</span>
                {w.description ? <span {...stylex.props(s.switchFor)}>{w.description}</span> : null}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {settingsLabel ? (
        <div {...stylex.props(s.sheetSection)}>
          <span {...stylex.props(s.sheetLabel)}>{settingsLabel}</span>
          <div role="radiogroup" aria-label={settingsLabel} {...stylex.props(s.group)}>
            {MODES.map((o) => {
              const on = o.mode === mode
              return (
                <button
                  key={o.mode}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => pick(o.mode)}
                  {...stylex.props(s.btn, s.option, on && s.on)}
                >
                  <HugeiconsIcon icon={o.icon} size={16} aria-hidden />
                  <span>{o.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      ) : null}
      {link ? (
        <button type="button" onClick={onLink} {...stylex.props(s.btn, s.sheetLang)}>
          <HugeiconsIcon icon={Globe02Icon} size={18} aria-hidden />
          <span>{link.label}</span>
        </button>
      ) : null}
    </div>
  )

  if (!modal) {
    if (!open) return null
    return (
      <div role="dialog" aria-labelledby={titleId} {...stylex.props(s.inline)}>
        {content}
      </div>
    )
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClose={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
      {...stylex.props(s.dialog)}
    >
      {content}
    </dialog>
  )
}

const enterUp = stylex.keyframes({ from: { transform: "translateY(100%)" }, to: { transform: "none" } })

const s = stylex.create({
  dialog: {
    boxSizing: "border-box",
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "#1C1C1F",
    fontFamily: "inherit",
    width: "min(520px, 100vw)",
    maxWidth: "100vw",
    maxHeight: "100dvh",
    marginBlock: "auto 0",
    marginInline: "auto",
    outline: "none",
    animationName: enterUp,
    animationDuration: "320ms",
    animationTimingFunction: "cubic-bezier(.2,.7,.2,1)",
    "::backdrop": { backgroundColor: "rgba(0, 0, 0, 0.32)" },
  },
  inline: { boxSizing: "border-box", width: "100%", color: "#1C1C1F", fontFamily: "inherit" },
  // Layout lives on an inner wrapper so a closed <dialog> stays hidden.
  sheet: {
    boxSizing: "border-box",
    width: "100%",
    maxHeight: "88dvh",
    overflowY: "auto",
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    paddingBottom: "calc(env(safe-area-inset-bottom) + 16px)",
    display: "flex",
    flexDirection: "column",
    gap: 12,
    fontSize: 16,
    lineHeight: "normal",
  },
  sheetInline: { maxHeight: "none", paddingBottom: 16 },
  grabber: { alignSelf: "center", flexShrink: 0, width: 36, height: 5, borderRadius: 999, backgroundColor: "#C9C9CF" },
  sheetHead: { display: "flex", alignItems: "center", justifyContent: "space-between" },
  sheetTitle: { margin: 0, fontSize: 20, fontWeight: 700 },
  btn: {
    boxSizing: "border-box",
    margin: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "inherit",
    font: "inherit",
    textAlign: "start",
    cursor: "pointer",
    outlineColor: "#1C1C1F",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  iconBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: { default: "transparent", ":hover": "#F7F7F8" },
  },
  wsList: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 2 },
  wsItem: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    width: "100%",
    padding: 8,
    borderRadius: 10,
    backgroundColor: { default: "transparent", ":hover": "#F7F7F8" },
  },
  wsOn: { backgroundColor: { default: "#E8E8EB", ":hover": "#E8E8EB" } },
  tile: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    width: 32,
    height: 32,
    borderRadius: 8,
    color: "#FFFFFF",
  },
  switchText: { display: "flex", flexDirection: "column", flex: 1, minWidth: 0 },
  switchName: { fontSize: 15, fontWeight: 600 },
  switchFor: { fontSize: 12, color: "#7A7A82", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  sheetSection: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "#E3E3E6",
  },
  sheetLabel: { fontSize: 12, color: "#7A7A82" },
  group: { display: "flex", width: "100%", gap: 2, padding: 2, boxSizing: "border-box", borderRadius: 10, backgroundColor: "#F7F7F8" },
  option: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    flex: 1,
    height: 36,
    borderRadius: 6,
    fontSize: 13,
    fontWeight: 600,
    color: { default: "#7A7A82", ":hover": "#1C1C1F" },
  },
  on: { backgroundColor: "#FFFFFF", color: { default: "#1C1C1F", ":hover": "#1C1C1F" } },
  sheetLang: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    width: "100%",
    padding: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "#E3E3E6",
    fontWeight: 600,
  },
})
