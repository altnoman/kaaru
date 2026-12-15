"use client"

import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Copy01Icon, MoreHorizontalIcon } from "@hugeicons/core-free-icons"

import type { Credential, CredentialOption, CredentialsProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"
/** The glass sheen: a top highlight over a translucent white fill. */
const SHEEN =
  "linear-gradient(180deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 30%), linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.56) 55%, rgba(255, 255, 255, 0.66) 100%)"
const BLUR = "blur(24px) saturate(160%)"
/** The glass rim: a gradient hairline that catches light top-left and dims bottom-right, instead of a solid border. */
const RIM =
  "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.35) 30%, rgba(255, 255, 255, 0.05) 55%, rgba(14, 14, 12, 0.07) 80%, rgba(255, 255, 255, 0.55) 100%)"

/**
 * Compact credentials in a glass card: inset rows with hairlines between. A key shows in mono with
 * a round copy button, a secret shows its mask and a note behind a round ⋯ menu (an action sheet on
 * the phone), and a setting is plain text. A due secret carries an ink badge after its label.
 */
export function Credentials({ title, subtitle, items, secretOptions, onCopy, onSecretOption }: CredentialsProps) {
  const id = useId()

  const copy = async (x: Credential) => {
    try {
      await navigator.clipboard.writeText(x.value)
    } catch {
      /* clipboard blocked: onCopy still confirms the intent */
    }
    onCopy?.(x.id)
  }

  return (
    <section aria-labelledby={id} {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 id={id} {...stylex.props(s.title)}>
            {title}
          </h2>
          {subtitle ? <p {...stylex.props(s.sub)}>{subtitle}</p> : null}
        </div>
      </header>
      <ul {...stylex.props(rows.list)}>
        {items.map((x) => {
          const isKey = x.kind === "key"
          const isSecret = x.kind === "secret"
          const menu = isSecret && secretOptions && secretOptions.length > 0
          return (
            <li key={x.id} {...stylex.props(rows.row)}>
              <span {...stylex.props(rows.main)}>
                <span {...stylex.props(s.label)}>
                  {x.label}
                  {x.badge ? <span {...stylex.props(s.tag)}>{x.badge}</span> : null}
                </span>
                {isSecret || (isKey && x.note) ? (
                  <span {...stylex.props(rows.sub)}>
                    <span {...stylex.props(rows.mono)}>{x.value}</span>
                    {x.note ? <span> · {x.note}</span> : null}
                  </span>
                ) : (
                  <span {...stylex.props(rows.sub, isKey && rows.mono)}>
                    {x.value}
                    {x.note ? ` · ${x.note}` : null}
                  </span>
                )}
              </span>
              {isKey ? (
                <button type="button" aria-label={`Copy ${x.label}`} title={`Copy ${x.label}`} onClick={() => copy(x)} {...stylex.props(s.round, s.focus)}>
                  <HugeiconsIcon icon={Copy01Icon} size={18} strokeWidth={1.6} aria-hidden />
                </button>
              ) : null}
              {menu ? (
                <Menu
                  label={x.label}
                  items={secretOptions}
                  onPick={(option) => onSecretOption?.(x.id, option)}
                  trigger={({ open, toggle, ref, id: panelId }) => (
                    <button
                      ref={ref}
                      type="button"
                      aria-label={`Options for ${x.label}`}
                      title={`Options for ${x.label}`}
                      aria-haspopup="menu"
                      aria-expanded={open}
                      aria-controls={open ? panelId : undefined}
                      onClick={toggle}
                      {...stylex.props(s.round, s.focus)}
                    >
                      <HugeiconsIcon icon={MoreHorizontalIcon} size={18} strokeWidth={1.6} aria-hidden />
                    </button>
                  )}
                />
              ) : null}
              {!isKey && !menu ? <span /> : null}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

type TriggerProps = { open: boolean; toggle: () => void; ref: RefObject<HTMLButtonElement | null>; id: string }

/**
 * An anchored menu on desktop and an action sheet on the phone. Arrow keys move, Escape closes
 * and returns focus to the trigger.
 */
function Menu({
  label,
  items,
  onPick,
  trigger,
  align = "end",
}: {
  label: string
  items: CredentialOption[]
  onPick: (id: string) => void
  trigger: (p: TriggerProps) => ReactNode
  align?: "start" | "end"
}) {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()
  const close = useCallback(() => setOpen(false), [])

  // Closes when a pointer goes down outside both the trigger and the panel.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (![btn, panel].some((r) => r.current?.contains(t))) close()
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open, close])

  useEffect(() => {
    if (!open) return
    panel.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        btn.current?.focus()
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault()
        const all = [...(panel.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])]
        const i = all.indexOf(document.activeElement as HTMLElement)
        all[(i + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length]?.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <div {...stylex.props(m.wrap)}>
      {trigger({ open, toggle: () => setOpen((v) => !v), ref: btn, id })}
      {open && (
        <>
          <div aria-hidden onClick={close} {...stylex.props(m.scrim)} />
          <div ref={panel} id={id} role="menu" aria-label={label} {...stylex.props(m.panel, align === "start" ? m.start : m.end)}>
            <p aria-hidden {...stylex.props(m.sheetTitle)}>
              {label}
            </p>
            {items.map((it) => (
              <button
                key={it.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false)
                  btn.current?.focus()
                  onPick(it.id)
                }}
                {...stylex.props(m.item, s.focus)}
              >
                {it.icon && (
                  <span {...stylex.props(m.icon)}>
                    <HugeiconsIcon icon={it.icon} size={16} strokeWidth={1.6} aria-hidden />
                  </span>
                )}
                <span {...stylex.props(m.text)}>
                  <span>{it.label}</span>
                  {it.detail && <span {...stylex.props(m.detail)}>{it.detail}</span>}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

const s = stylex.create({
  card: {
    position: "relative",
    boxSizing: "border-box",
    minWidth: 0,
    height: "100%",
    display: "flex",
    flexDirection: "column",
    gap: 14,
    paddingBlock: 18,
    paddingInline: { default: 20, [PHONE]: 18 },
    borderRadius: 22,
    // Opaque enough that text keeps its contrast whatever the blurred page behind it is.
    backgroundColor: "transparent",
    backgroundImage: SHEEN,
    backdropFilter: BLUR,
    WebkitBackdropFilter: BLUR,
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
    "::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage: RIM,
      maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
      maskClip: "content-box, border-box",
      maskComposite: "exclude",
      pointerEvents: "none",
    },
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minHeight: 38 },
  titles: { display: "grid", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.005em", color: "#0E0E0C" },
  sub: { margin: 0, fontSize: 13, color: "#6B6A64", lineHeight: 1.4 },
  label: { display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 500 },
  tag: { height: 20, paddingInline: 8, borderRadius: 999, backgroundColor: "#0E0E0C", color: "#FFFFFF", fontSize: 11, fontWeight: 500, lineHeight: "20px" },
  focus: {
    outlineColor: "#A673EE",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  // The round ghost button (copy, ⋯), 40px on desktop, 44px on the phone.
  round: {
    flexShrink: 0,
    boxSizing: "border-box",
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
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
    transitionProperty: "background-color, transform",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
    transform: { default: null, ":active": "scale(0.97)" },
  },
})

/** Inset grouped rows (44px+, hairlines between). */
const rows = stylex.create({
  list: { display: "grid", margin: 0, marginTop: -6, padding: 0, listStyle: "none" },
  row: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    alignItems: "center",
    columnGap: 12,
    minHeight: { default: 48, [PHONE]: 54 },
    paddingBlock: 6,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: { default: "#E8E7E1", ":first-child": "transparent" },
  },
  main: { display: "grid", gap: 2, minWidth: 0 },
  sub: { fontSize: 12, color: "#6B6A64", overflowWrap: "anywhere" },
  mono: { fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace', fontSize: 13, letterSpacing: "0.02em" },
})

const pop = stylex.keyframes({ from: { opacity: 0, transform: "translateY(-4px)" }, to: { opacity: 1, transform: "none" } })
const up = stylex.keyframes({ from: { transform: "translateY(100%)" }, to: { transform: "none" } })

const m = stylex.create({
  wrap: { position: "relative", display: "inline-flex" },
  scrim: { display: { default: "none", [PHONE]: "block" }, position: "fixed", inset: 0, backgroundColor: "rgba(14, 14, 12, 0.32)", zIndex: 69 },
  panel: {
    zIndex: 70,
    boxSizing: "border-box",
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
    borderRadius: { default: 14, [PHONE]: "28px 28px 0 0" },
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
    touchAction: "manipulation",
  },
  icon: { width: 28, height: 28, display: "grid", placeItems: "center", borderRadius: 8, backgroundColor: "#F0EFEA" },
  text: { flexGrow: 1, display: "grid" },
  detail: { fontSize: 12, color: "#6B6A64" },
})
