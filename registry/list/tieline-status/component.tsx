"use client"

import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Alert01Icon, MoreHorizontalIcon, Tick02Icon } from "@hugeicons/core-free-icons"

import type { ListMenuOption, ListProps } from "../_contract"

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
 * Service status in a glass card. Operational rows sit quiet in gray with a check; an incident
 * (warning or critical) gets the ink disc with an alert glyph and its own View pill. A quiet pill
 * with an optional glyph (Subscribe) sits in the corner.
 */
export function List({ title, subtitle, items, action, onAction, actionIcon, onItemAction, footnote, itemMenu, onItemMenu }: ListProps) {
  const id = useId()
  return (
    <section aria-labelledby={id} {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 id={id} {...stylex.props(s.title)}>
            {title}
          </h2>
          {subtitle ? <p {...stylex.props(s.sub)}>{subtitle}</p> : null}
        </div>
        {action ? (
          <div {...stylex.props(s.action)}>
            <button type="button" onClick={onAction} {...stylex.props(s.pill, s.focus)}>
              {actionIcon ? <HugeiconsIcon icon={actionIcon} size={16} strokeWidth={1.6} aria-hidden /> : null}
              <span>{action}</span>
            </button>
          </div>
        ) : null}
      </header>
      <ul {...stylex.props(rows.list)}>
        {items.map((x) => {
          const warn = x.tone === "warning" || x.tone === "critical"
          const menu = itemMenu && itemMenu.length > 0
          const open = x.action ? (
            <button type="button" onClick={() => onItemAction?.(x.id)} {...stylex.props(s.open, s.focus)}>
              {x.action}
            </button>
          ) : null
          return (
            <li key={x.id} {...stylex.props(rows.row, rows.withIcon)}>
              <span {...stylex.props(s.icon, warn ? s.iconWarn : s.iconOk)}>
                <HugeiconsIcon icon={warn ? Alert01Icon : Tick02Icon} size={14} strokeWidth={2} aria-hidden />
              </span>
              <span {...stylex.props(rows.main)}>
                <span {...stylex.props(rows.title)}>{x.title}</span>
                <span {...stylex.props(rows.sub)}>{x.meta}</span>
                {x.detail ? <span {...stylex.props(rows.sub)}>{x.detail}</span> : null}
              </span>
              {x.value || x.valueDetail || menu ? (
                <span {...stylex.props(rows.trail)}>
                  {x.value || x.valueDetail ? (
                    <span {...stylex.props(s.when)}>
                      {x.value ? <span {...stylex.props(rows.value)}>{x.value}</span> : null}
                      {x.valueDetail ? <span {...stylex.props(rows.sub)}>{x.valueDetail}</span> : null}
                    </span>
                  ) : null}
                  {open}
                  {menu ? (
                    <Menu
                      label={x.title}
                      items={itemMenu}
                      onPick={(option) => onItemMenu?.(x.id, option)}
                      trigger={({ open: shown, toggle, ref, id: panelId }) => (
                        <button
                          ref={ref}
                          type="button"
                          aria-label={`Options for ${x.title}`}
                          title={`Options for ${x.title}`}
                          aria-haspopup="menu"
                          aria-expanded={shown}
                          aria-controls={shown ? panelId : undefined}
                          onClick={toggle}
                          {...stylex.props(s.round, s.focus)}
                        >
                          <HugeiconsIcon icon={MoreHorizontalIcon} size={18} strokeWidth={1.6} aria-hidden />
                        </button>
                      )}
                    />
                  ) : null}
                </span>
              ) : (
                (open ?? <span />)
              )}
            </li>
          )
        })}
      </ul>
      {footnote ? (
        <p {...stylex.props(s.foot)}>
          <span>{footnote}</span>
        </p>
      ) : null}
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
  items: ListMenuOption[]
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
  action: { flexShrink: 0, display: "flex", alignItems: "center", gap: 6 },
  focus: {
    outlineColor: "#A673EE",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  // A quiet pill button (Subscribe).
  pill: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    boxSizing: "border-box",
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
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
    transform: { default: null, ":active": "scale(0.97)" },
  },
  when: { display: "grid", justifyItems: "end", gap: 2 },
  foot: { margin: 0, marginTop: "auto", paddingTop: 4, fontSize: 13, color: "#6B6A64" },
  // The round ghost button (a row's ⋯), 40px on desktop, 44px on the phone.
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
  icon: { width: 28, height: 28, display: "grid", placeItems: "center", borderRadius: 999 },
  iconOk: { backgroundColor: "#F0EFEA", color: "#6B6A64" },
  iconWarn: { backgroundColor: "#0E0E0C", color: "#FFFFFF" },
  // An incident's View: a ghost pill, 34px tall (44px on the phone).
  open: {
    boxSizing: "border-box",
    height: { default: 34, [PHONE]: 44 },
    margin: 0,
    paddingBlock: 1,
    paddingInline: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    backgroundColor: { default: "transparent", ":hover": "#F0EFEA" },
    color: "#0E0E0C",
    font: "inherit",
    fontSize: 13,
    whiteSpace: "nowrap",
    cursor: "pointer",
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
  },
})

/** Inset grouped rows (44px+, hairlines between), with a 32px column for the state disc. */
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
  withIcon: { gridTemplateColumns: "32px minmax(0, 1fr) auto" },
  main: { display: "grid", gap: 2, minWidth: 0 },
  title: { fontSize: 14, fontWeight: 500, fontVariantNumeric: "tabular-nums", overflowWrap: "anywhere" },
  sub: { fontSize: 12, color: "#6B6A64", overflowWrap: "anywhere" },
  value: { fontSize: 14, fontVariantNumeric: "tabular-nums", textAlign: "right" },
  trail: { display: "flex", alignItems: "center", gap: 6 },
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
