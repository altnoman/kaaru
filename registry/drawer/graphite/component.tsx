"use client"

import { useEffect, useId, useRef } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"

import type { DrawerProps, DrawerRow } from "../_contract"

const PHONE = "@media (max-width: 767px)"

/**
 * A white bottom sheet with 16px top corners and a gray grabber over a dim scrim; on wide screens the
 * same panel stands at the window's edge on one hairline. A bold 20px title, facts as rows on gray
 * hairlines with state shown by pill fill weight, a red primary button and a gray one beside it.
 */
export function Drawer({
  open,
  onOpenChange,
  title,
  subtitle,
  lede,
  rows,
  primaryAction,
  secondaryAction,
  onPrimaryAction,
  onSecondaryAction,
  presentation = "modal",
}: DrawerProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const modal = presentation === "modal"

  useEffect(() => {
    if (!modal) return
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
  }, [open, modal])

  const close = () => onOpenChange(false)

  const content = (
    <div {...stylex.props(styles.sheet, !modal && styles.sheetInline)}>
      <span aria-hidden {...stylex.props(styles.grabber, !modal && styles.grabberInline)} />
      <header {...stylex.props(styles.head)}>
        <div {...stylex.props(styles.headText)}>
          <h2 id={titleId} {...stylex.props(styles.title)}>
            {title}
          </h2>
          <p {...stylex.props(styles.sub)}>{subtitle}</p>
        </div>
        <button type="button" onClick={close} aria-label="Close" title="Close" {...stylex.props(styles.focus, styles.iconBtn)}>
          <HugeiconsIcon icon={Cancel01Icon} size={18} aria-hidden />
        </button>
      </header>
      <div {...stylex.props(styles.body)}>
        {lede ? <p {...stylex.props(styles.lede)}>{lede}</p> : null}
        <dl {...stylex.props(styles.facts)}>
          {rows.map((r: DrawerRow) => {
            const tone = r.tone ?? "neutral"
            return (
              <div key={r.id} {...stylex.props(styles.fact)}>
                <dt {...stylex.props(styles.label)}>{r.label}</dt>
                <dd {...stylex.props(styles.value)}>
                  {tone === "neutral" ? r.value : <span {...stylex.props(styles.tag, tags[tone])}>{r.value}</span>}
                </dd>
              </div>
            )
          })}
        </dl>
      </div>
      {primaryAction || secondaryAction ? (
        <footer {...stylex.props(styles.foot)}>
          {secondaryAction ? (
            <button
              type="button"
              onClick={() => {
                onSecondaryAction?.()
                close()
              }}
              {...stylex.props(styles.focus, styles.btn, styles.soft)}
            >
              {secondaryAction}
            </button>
          ) : null}
          {primaryAction ? (
            <button
              type="button"
              onClick={() => {
                onPrimaryAction?.()
                close()
              }}
              {...stylex.props(styles.focus, styles.btn, styles.primary)}
            >
              {primaryAction}
            </button>
          ) : null}
        </footer>
      ) : null}
    </div>
  )

  if (!modal) {
    if (!open) return null
    return (
      <div role="dialog" aria-labelledby={titleId} {...stylex.props(styles.inline)}>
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
      {...stylex.props(styles.dialog)}
    >
      {content}
    </dialog>
  )
}

/** Fill weight, not hue: solid ink needs action, an outline needs a look, soft gray is in hand. */
const tags = stylex.create({
  critical: { backgroundColor: "#1C1C1F", borderColor: "#1C1C1F", color: "#FFFFFF" },
  warning: { backgroundColor: "#FFFFFF", borderColor: "#C9C9CF", color: "#4A4A50" },
  positive: { backgroundColor: "#E8E8EB", borderColor: "#E8E8EB", color: "#4A4A50" },
})

const enterSide = stylex.keyframes({ from: { transform: "translateX(24px)", opacity: 0 }, to: { transform: "none", opacity: 1 } })
const enterUp = stylex.keyframes({ from: { transform: "translateY(100%)" }, to: { transform: "none" } })

const styles = stylex.create({
  dialog: {
    boxSizing: "border-box",
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "#1C1C1F",
    fontFamily: "inherit",
    maxWidth: "100vw",
    maxHeight: "100dvh",
    width: { default: "min(420px, 100vw)", [PHONE]: "100vw" },
    height: { default: "100dvh", [PHONE]: "auto" },
    marginBlock: { default: 0, [PHONE]: "auto 0" },
    marginInline: { default: "auto 0", [PHONE]: 0 },
    outline: "none",
    animationName: { default: enterSide, [PHONE]: enterUp },
    animationDuration: { default: "220ms", [PHONE]: "320ms" },
    animationTimingFunction: "cubic-bezier(.2,.7,.2,1)",
    "::backdrop": { backgroundColor: "rgba(0, 0, 0, 0.32)" },
  },
  inline: { boxSizing: "border-box", width: "min(420px, 100%)", color: "#1C1C1F", fontFamily: "inherit" },
  // Layout lives on an inner wrapper so a closed <dialog> stays hidden.
  sheet: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: 12,
    height: { default: "100%", [PHONE]: "auto" },
    maxHeight: { default: "none", [PHONE]: "88dvh" },
    paddingTop: 16,
    paddingInline: 16,
    paddingBottom: "calc(env(safe-area-inset-bottom) + 16px)",
    backgroundColor: "#FFFFFF",
    borderInlineStartWidth: { default: 1, [PHONE]: 0 },
    borderInlineStartStyle: "solid",
    borderInlineStartColor: "#E3E3E6",
    borderTopLeftRadius: { default: 0, [PHONE]: 16 },
    borderTopRightRadius: { default: 0, [PHONE]: 16 },
  },
  sheetInline: {
    height: "auto",
    maxHeight: "none",
    paddingTop: 16,
    paddingBottom: 16,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E3E3E6",
    borderRadius: 16,
  },
  grabber: {
    display: { default: "none", [PHONE]: "block" },
    flexShrink: 0,
    alignSelf: "center",
    width: 36,
    height: 5,
    borderRadius: 999,
    backgroundColor: "#C9C9CF",
  },
  grabberInline: { display: "none" },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 },
  headText: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 20, fontWeight: 700, lineHeight: 1.25 },
  sub: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#7A7A82" },
  focus: {
    font: "inherit",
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
    padding: 0,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: { default: "transparent", ":hover": "#F7F7F8" },
    color: "#1C1C1F",
  },
  body: { display: "flex", flexDirection: "column", gap: 12, flexGrow: 1, minHeight: 0, overflowY: "auto" },
  lede: { margin: 0, fontSize: 15, lineHeight: 1.5, color: "#4A4A50", textWrap: "pretty" },
  facts: { display: "flex", flexDirection: "column", margin: 0 },
  fact: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 44,
    paddingBlock: 8,
    boxSizing: "border-box",
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "#E3E3E6",
  },
  label: { minWidth: 0, fontSize: 14, lineHeight: 1.35, color: "#4A4A50" },
  value: { margin: 0, flexShrink: 0, fontSize: 14, fontWeight: 600, fontVariantNumeric: "tabular-nums" },
  tag: {
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "center",
    height: 22,
    paddingInline: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    fontSize: 12,
    fontWeight: 600,
    whiteSpace: "nowrap",
  },
  foot: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "#E3E3E6",
  },
  btn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexGrow: { default: 0, [PHONE]: 1 },
    height: { default: 36, "@media (pointer: coarse)": 44 },
    paddingBlock: 0,
    paddingInline: 14,
    borderWidth: 0,
    borderRadius: 10,
    fontSize: 13,
    fontWeight: 600,
    whiteSpace: "nowrap",
  },
  soft: { backgroundColor: { default: "#E8E8EB", ":hover": "#E3E3E6" }, color: "#1C1C1F" },
  primary: { backgroundColor: { default: "#D9101E", ":hover": "#C8101C" }, color: "#FFFFFF" },
})
