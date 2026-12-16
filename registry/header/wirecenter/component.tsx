"use client"

import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type Ref } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import type { HeaderProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const MID = "@media (min-width: 861px) and (max-width: 1199px)"

/*
 * Night page header over a photo: a large light title with the as-of note at its right, then the
 * verdict sentence opened by the range it governs (an ink pill that drops a menu). On phones the title
 * turns semibold, the as-of note follows the sentence, and the range becomes a full-width segmented
 * control using each range's short label. Breadcrumb, back link, actions, search and user are not drawn.
 */
export function Header({ title, subtitle, meta, verdict, ranges, rangeId, onRangeChange, rangesLabel = "Date range" }: HeaderProps) {
  const range = ranges?.find((r) => r.id === rangeId) ?? ranges?.[0]
  const line = verdict ?? subtitle
  return (
    <header {...stylex.props(styles.head)}>
      <div {...stylex.props(styles.titleRow)}>
        <h1 {...stylex.props(styles.h1)}>{title}</h1>
        {meta ? <span {...stylex.props(styles.asOf)}>{meta}</span> : null}
      </div>
      {line || range ? (
        <div {...stylex.props(styles.verdict)}>
          {ranges && range ? (
            <span {...stylex.props(styles.rangeWrap)}>
              <Menu
                label={rangesLabel}
                align="start"
                items={ranges.map((r) => ({ id: r.id, label: r.label, checked: r.id === range.id, onSelect: () => onRangeChange?.(r.id) }))}
                trigger={({ open, toggle, ref, id }) => (
                  <button
                    ref={ref}
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={open}
                    aria-controls={id}
                    aria-label={`${rangesLabel}: ${range.label}`}
                    onClick={toggle}
                    {...stylex.props(styles.range, open && styles.rangeOpen)}
                  >
                    {range.label}
                    <span aria-hidden {...stylex.props(styles.rangeIcon, open && styles.rangeIconOpen)}>
                      <HugeiconsIcon icon={ArrowDown01Icon} size={15} strokeWidth={1.6} />
                    </span>
                  </button>
                )}
              />
            </span>
          ) : null}
          {line} {meta ? <span {...stylex.props(styles.asOfPhone)}>{meta}</span> : null}
        </div>
      ) : null}
      {ranges && range ? (
        <div {...stylex.props(styles.phoneRange)}>
          <div role="radiogroup" aria-label={rangesLabel} {...stylex.props(seg.track)}>
            {ranges.map((r) => {
              const on = r.id === range.id
              return (
                <button
                  key={r.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => onRangeChange?.(r.id)}
                  {...stylex.props(seg.item, on && seg.itemOn)}
                >
                  {r.short ?? r.label}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}
    </header>
  )
}

/* ── Menu: a smoked panel under its trigger, arrow keys and Escape ─────────────── */
type MenuItem = { id: string; label: string; detail?: string; checked?: boolean; current?: boolean; disabled?: boolean; onSelect?: () => void }
type Trigger = (p: { open: boolean; toggle: () => void; ref: Ref<HTMLButtonElement>; id: string }) => ReactNode

function Menu({ label, items, align = "end", trigger }: { label: string; items: MenuItem[]; align?: "start" | "end"; trigger: Trigger }) {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()
  const close = useCallback(() => setOpen(false), [])
  useEffect(() => {
    if (!open) return
    const on = (e: PointerEvent) => {
      const t = e.target as Node
      if (btn.current?.contains(t) || panel.current?.contains(t)) return
      close()
    }
    document.addEventListener("pointerdown", on)
    return () => document.removeEventListener("pointerdown", on)
  }, [open, close])
  const toggle = () => {
    setOpen((o) => !o)
    requestAnimationFrame(() =>
      panel.current?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"]), [role="menuitemradio"]')?.focus(),
    )
  }
  const onKey = (e: React.KeyboardEvent) => {
    const list = Array.from(panel.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])
    const i = list.indexOf(document.activeElement as HTMLElement)
    if (e.key === "Escape") {
      e.stopPropagation()
      setOpen(false)
      btn.current?.focus()
    }
    if (e.key === "ArrowDown") {
      e.preventDefault()
      list[(i + 1) % list.length]?.focus()
    }
    if (e.key === "ArrowUp") {
      e.preventDefault()
      list[(i - 1 + list.length) % list.length]?.focus()
    }
  }
  const radio = items.some((it) => it.checked !== undefined)
  return (
    <div {...stylex.props(menu.wrap)}>
      {trigger({ open, toggle, ref: btn, id })}
      {open ? (
        <div ref={panel} id={id} role="menu" aria-label={label} onKeyDown={onKey} {...stylex.props(menu.panel, align === "start" ? menu.start : menu.end)}>
          {items.map((it) => (
            <button
              key={it.id}
              type="button"
              role={radio ? "menuitemradio" : "menuitem"}
              aria-checked={radio ? !!it.checked : undefined}
              aria-current={it.current ? "page" : undefined}
              aria-disabled={it.disabled || undefined}
              tabIndex={-1}
              onClick={() => {
                if (it.disabled) return
                it.onSelect?.()
                setOpen(false)
                btn.current?.focus()
              }}
              {...stylex.props(menu.item, it.disabled && menu.disabled)}
            >
              <span {...stylex.props(menu.texts)}>
                <span>{it.label}</span>
                {it.detail ? <span {...stylex.props(menu.detail)}>{it.detail}</span> : null}
              </span>
              {it.checked ? <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={1.6} aria-hidden /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}

const styles = stylex.create({
  head: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "flex-end",
    gap: { default: 6, [PHONE]: 8 },
    paddingBottom: { default: 16, [PHONE]: 4 },
    minWidth: 0,
    color: "#F3F5F6",
    fontFamily: "inherit",
  },
  titleRow: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, flexWrap: "wrap", rowGap: 12 },
  h1: {
    margin: 0,
    fontFamily: '"Urbanist", ui-sans-serif, system-ui, sans-serif',
    fontSize: { default: 56, [MID]: 46, [PHONE]: 34 },
    fontWeight: { default: 300, [PHONE]: 600 },
    letterSpacing: "-0.035em",
    lineHeight: 1.05,
  },
  verdict: { fontSize: 15, lineHeight: 1.6, color: "#F3F5F6", maxWidth: "80ch", textWrap: "pretty" },
  asOf: { display: { default: "inline", [PHONE]: "none" }, color: "#B7C0BB", whiteSpace: "nowrap", fontSize: 13, paddingBottom: 8 },
  asOfPhone: { display: { default: "none", [PHONE]: "inline" }, color: "#B7C0BB", whiteSpace: "nowrap", fontSize: 13 },
  rangeWrap: { display: { default: "inline-block", [PHONE]: "none" }, marginRight: 8, verticalAlign: "baseline" },
  range: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    height: 28,
    paddingLeft: 12,
    paddingRight: 8,
    borderRadius: 999,
    fontFamily: "inherit",
    fontSize: 14,
    fontWeight: 600,
    color: "#10161A",
    backgroundColor: { default: "#F3F5F6", ":hover": "#FFFFFF" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    outlineColor: "#FFFFFF",
    outlineOffset: 2,
    transition: "background-color .15s",
  },
  rangeOpen: { backgroundColor: "#FFFFFF" },
  rangeIcon: { display: "inline-flex", transition: "transform .2s" },
  rangeIconOpen: { transform: "rotate(180deg)" },
  phoneRange: { display: { default: "none", [PHONE]: "block" }, marginTop: 6 },
})

/* The phone range: a translucent track, the picked segment a light pill with ink text. */
const seg = stylex.create({
  track: {
    display: "flex",
    width: "100%",
    boxSizing: "border-box",
    alignItems: "center",
    gap: 2,
    padding: 3,
    borderRadius: 999,
    backgroundColor: { default: "rgba(255,255,255,.08)", ":hover": "rgba(255,255,255,.14)" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
  },
  item: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    cursor: "pointer",
    flexGrow: 1,
    flexBasis: 0,
    height: 38,
    paddingInline: 6,
    borderRadius: 999,
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    color: { default: "#B7C0BB", ":hover": "#F3F5F6" },
    whiteSpace: "nowrap",
    outlineColor: "#FFFFFF",
    outlineOffset: 2,
    transition: "background-color 140ms, color 140ms, transform 140ms",
    transform: { default: null, ":active": "scale(.97)" },
  },
  itemOn: {
    backgroundColor: { default: "rgba(243,245,246,.92)", ":hover": "rgba(255,255,255,.98)" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    color: { default: "#10161A", ":hover": "#10161A" },
  },
})

const menu = stylex.create({
  wrap: { position: "relative", display: "inline-flex" },
  panel: {
    position: "absolute",
    top: "calc(100% + 6px)",
    zIndex: 40,
    minWidth: 220,
    maxWidth: "min(320px, calc(100vw - 32px))",
    boxSizing: "border-box",
    padding: 6,
    borderRadius: 18,
    backgroundColor: "rgba(34,42,50,.90)",
    backdropFilter: "blur(24px)",
    WebkitBackdropFilter: "blur(24px)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.14)",
    color: "#F3F5F6",
    display: "flex",
    flexDirection: "column",
  },
  start: { left: 0 },
  end: { right: 0 },
  item: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,.07)", ":focus-visible": "rgba(255,255,255,.07)" },
    outline: { ":focus-visible": "none" },
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 44,
    paddingInline: 12,
    borderRadius: 12,
    textAlign: "left",
    font: "inherit",
    fontSize: 14,
    fontWeight: 400,
    color: "#F3F5F6",
  },
  texts: { display: "flex", flexDirection: "column", gap: 1, minWidth: 0 },
  detail: { fontSize: 12, color: "#B7C0BB" },
  disabled: { color: "#86908B", cursor: "default", backgroundColor: { default: "transparent", ":hover": "transparent" } },
})
