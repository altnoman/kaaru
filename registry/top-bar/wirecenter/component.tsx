"use client"

import { useCallback, useEffect, useId, useRef, useState, type ReactNode, type Ref } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import type { TopBarProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const RAIL = "@media (min-width: 861px) and (max-width: 1199px)"

/** Nav items that stay in the bar at every desktop width; the next two only from 1200 px up. */
const ALWAYS = 4
const WIDE = 6

/*
 * Night top bar over a photo: the mark alone at the left edge, the nav as plain text with the current
 * page in a translucent pill, a More menu for the rest, then the scope switch and one capsule holding
 * the actions and the owner's photo (which opens the workspace menu). Transparent at the top of the page,
 * a blurred smoked fill with one hairline once the page scrolls under it. The search field is not drawn.
 */
export function TopBar({
  workspace,
  actions,
  user,
  onAction,
  nav = [],
  activeNavId,
  onNavigate,
  brand,
  scopes,
  scopeId,
  onScopeChange,
  scopeLabel = "Scope",
}: TopBarProps) {
  const past = useScrolledPast(8)
  const wide = nav.slice(ALWAYS, WIDE)
  const rest = nav.slice(WIDE)
  const scope = scopes?.find((s) => s.id === scopeId) ?? scopes?.[0]
  const go = (id: string) => onNavigate?.(id)
  return (
    <header {...stylex.props(styles.top, past && styles.topOn)}>
      <a href="#main" aria-label={brand?.name ?? workspace} {...stylex.props(styles.mark)}>
        {brand?.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={brand.logo} alt="" width={30} height={30} {...stylex.props(styles.logo)} />
        ) : (
          <Mark />
        )}
      </a>
      <nav aria-label="Main" {...stylex.props(styles.nav)}>
        <ul {...stylex.props(styles.navList)}>
          {nav.map((n, i) => {
            const on = n.id === activeNavId
            return (
              <li key={n.id} {...stylex.props(styles.li, styles.deskOnly, i >= ALWAYS && i < WIDE && styles.wideOnly, i >= WIDE && styles.hidden)}>
                <a
                  href="#main"
                  aria-current={on ? "page" : undefined}
                  onClick={(e) => {
                    e.preventDefault()
                    go(n.id)
                  }}
                  {...stylex.props(styles.navItem, on && styles.navOn, on && fill.flat)}
                >
                  {n.label}
                </a>
              </li>
            )
          })}
          {rest.length > 0 ? (
            <li {...stylex.props(styles.li, styles.wideOnly)}>
              <MoreMenu items={rest} onPick={go} activeId={activeNavId} />
            </li>
          ) : null}
          {nav.length > 0 ? (
            <li {...stylex.props(styles.li, styles.phoneOnly)}>
              <MoreMenu items={nav} onPick={go} activeId={activeNavId} label={nav.find((n) => n.id === activeNavId)?.label ?? "Pages"} />
            </li>
          ) : null}
          {wide.length + rest.length > 0 ? (
            <li {...stylex.props(styles.li, styles.midOnly)}>
              <MoreMenu items={[...wide, ...rest]} onPick={go} activeId={activeNavId} />
            </li>
          ) : null}
        </ul>
      </nav>
      <div {...stylex.props(styles.cluster)}>
        {scopes && scopes.length > 0 && scope ? (
          <Menu
            label={scopeLabel}
            align="start"
            items={scopes.map((x) => ({ id: x.id, label: x.label, detail: x.detail, checked: x.id === scope.id, onSelect: () => onScopeChange?.(x.id) }))}
            trigger={({ open, toggle, ref, id }) => (
              <button ref={ref} type="button" aria-expanded={open} aria-controls={id} aria-haspopup="menu" onClick={toggle} {...stylex.props(styles.scopeBtn, fill.flat)}>
                <span {...stylex.props(styles.srOnly)}>{scopeLabel}: </span>
                {scope.label}
                <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={1.6} aria-hidden />
              </button>
            )}
          />
        ) : null}
        {/* The actions and the owner share one capsule; the face closes the right end. */}
        <span {...stylex.props(styles.pair, fill.flat)}>
          {actions.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-label={a.badge ? `${a.label}, ${a.badge} new` : a.label}
              title={a.label}
              onClick={() => onAction?.(a.id)}
              {...stylex.props(styles.pairAdd)}
            >
              <HugeiconsIcon icon={a.icon} size={20} strokeWidth={1.6} aria-hidden />
            </button>
          ))}
          <Menu
            label="Workspace menu"
            items={[
              { id: "workspace", label: workspace, detail: `${user.name}, ${user.role}`, disabled: true },
              { id: "settings", label: "Workspace settings", onSelect: () => onAction?.("settings") },
              { id: "switch", label: "Switch workspace", onSelect: () => onAction?.("switch-workspace") },
            ]}
            trigger={({ open, toggle, ref, id }) => (
              <button
                ref={ref}
                type="button"
                aria-expanded={open}
                aria-controls={id}
                aria-haspopup="menu"
                aria-label={`${user.name}, ${workspace}. Open the workspace menu`}
                onClick={toggle}
                {...stylex.props(styles.me)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={user.avatar} alt="" width={34} height={34} {...stylex.props(styles.photo)} />
              </button>
            )}
          />
        </span>
      </div>
    </header>
  )
}

function MoreMenu({ items, onPick, activeId, label }: { items: { id: string; label: string }[]; onPick: (id: string) => void; activeId?: string; label?: string }) {
  return (
    <Menu
      label={label ? "Pages" : "More pages"}
      align="start"
      items={items.map((n) => ({ id: n.id, label: n.label, checked: undefined, current: n.id === activeId, onSelect: () => onPick(n.id) }))}
      trigger={({ open, toggle, ref, id }) => (
        <button ref={ref} type="button" aria-expanded={open} aria-controls={id} aria-haspopup="menu" onClick={toggle} {...stylex.props(styles.navItem, styles.navMore, label !== undefined && styles.navOn, label !== undefined && fill.flat)}>
          {label ?? "More"}
          <HugeiconsIcon icon={ArrowDown01Icon} size={14} strokeWidth={1.6} aria-hidden />
        </button>
      )}
    />
  )
}

/** The mark on its smoked-glass tile: three lines fanning into one lime node. */
function Mark() {
  return (
    <svg width={30} height={30} viewBox="0 0 24 24" aria-hidden focusable="false">
      <rect width="24" height="24" rx={6.5} fill="#181E25" />
      <g transform="translate(3.6 3.6) scale(0.7)">
        <path d="M2 4.5c7 0 9 7.5 14.5 7.5c-5.5 0-7.5 7.5-14.5 7.5v-2c5.6 0 7.2-4.6 10.4-5.5C9.2 11.1 7.6 6.5 2 6.5Z" fill="#F3F5F6" />
        <path d="M2 11h14v2H2z" fill="#F3F5F6" />
        <path d="M16 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0Z" fill="#E3E65A" />
      </g>
    </svg>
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

function useScrolledPast(px: number) {
  const [past, setPast] = useState(false)
  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setPast(window.scrollY > px))
    }
    on()
    window.addEventListener("scroll", on, { passive: true })
    window.addEventListener("resize", on)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("scroll", on)
      window.removeEventListener("resize", on)
    }
  }, [px])
  return past
}

/** Controls carry a faint translucent fill over a 20px blur: no edge, no highlight. */
const fill = stylex.create({
  flat: {
    backgroundColor: { default: "rgba(255,255,255,.08)", ":hover": "rgba(255,255,255,.14)" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    color: "#F3F5F6",
  },
})

const styles = stylex.create({
  top: {
    display: "flex",
    alignItems: "center",
    gap: { default: 28, [RAIL]: 16, [PHONE]: 12 },
    position: "sticky",
    top: 0,
    zIndex: 40,
    boxSizing: "border-box",
    height: 72,
    paddingInline: { default: 24, [PHONE]: 16 },
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "transparent",
    color: "#F3F5F6",
    fontFamily: "inherit",
    transition: "background-color 220ms, border-color 220ms",
  },
  topOn: {
    backgroundColor: "rgba(20,28,40,.45)",
    backdropFilter: "blur(18px)",
    WebkitBackdropFilter: "blur(18px)",
    borderBottomColor: "rgba(255,255,255,.14)",
  },
  mark: { display: "inline-flex", flexShrink: 0, borderRadius: 10, outlineColor: "#FFFFFF", outlineOffset: 2 },
  logo: { display: "block", width: 30, height: 30, borderRadius: 8, objectFit: "cover" },
  nav: { minWidth: 0, flexGrow: 1, overflow: { default: "visible", [PHONE]: "hidden" } },
  navList: { display: "flex", alignItems: "center", gap: 2, margin: 0, padding: 0, listStyle: "none" },
  li: { display: "list-item" },
  navItem: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    height: 38,
    paddingInline: { default: 14, [RAIL]: 11 },
    borderRadius: 999,
    font: "inherit",
    fontSize: 14,
    fontWeight: 500,
    color: { default: "#B7C0BB", ":hover": "#F3F5F6" },
    textDecoration: "none",
    whiteSpace: "nowrap",
    cursor: "pointer",
    outlineColor: "#FFFFFF",
    outlineOffset: 2,
    transition: "color 140ms",
  },
  navOn: { color: "#F3F5F6", fontWeight: 600 },
  navMore: { cursor: "pointer" },
  wideOnly: { display: { default: "list-item", [RAIL]: "none", [PHONE]: "none" } },
  midOnly: { display: { default: "none", [RAIL]: "list-item", [PHONE]: "none" } },
  hidden: { display: "none" },
  deskOnly: { display: { default: "list-item", [PHONE]: "none" } },
  phoneOnly: { display: { default: "none", [PHONE]: "list-item" } },
  cluster: { display: "flex", alignItems: "center", gap: 8, flexShrink: 0 },
  me: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    padding: 0,
    borderRadius: 999,
    display: "inline-flex",
    backgroundColor: "transparent",
    outlineColor: "#FFFFFF",
    outlineOffset: 2,
  },
  pair: { display: "inline-flex", alignItems: "center", gap: 2, padding: 3, borderRadius: 999 },
  pairAdd: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    width: 34,
    height: 34,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    color: "inherit",
    backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,.16)" },
    outlineColor: "#FFFFFF",
    outlineOffset: 2,
    transition: "background-color 140ms",
  },
  photo: {
    display: "block",
    width: 34,
    height: 34,
    borderRadius: 999,
    objectFit: "cover",
    flexShrink: 0,
    backgroundColor: "rgba(255,255,255,.12)",
  },
  scopeBtn: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 40,
    paddingInline: 14,
    borderRadius: 999,
    font: "inherit",
    fontSize: 14,
    fontWeight: 600,
    whiteSpace: "nowrap",
    outlineColor: "#FFFFFF",
    outlineOffset: 2,
  },
  srOnly: { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)", whiteSpace: "nowrap" },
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
