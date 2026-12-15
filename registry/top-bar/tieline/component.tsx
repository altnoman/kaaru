"use client"

import { Fragment, useCallback, useEffect, useId, useRef, useState, type ReactNode, type RefObject } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, Search01Icon, SquareLock02Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import type { TopBarNavItem, TopBarProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const NARROW = "@media (max-width: 1180px)"
/** Below this the bar can't afford inline nav labels: icons only, tooltips instead. */
const COMPACT = "@media (max-width: 1299px)"
/** Narrowest desktop band (861–960): the search tile goes and gaps tighten. */
const TIGHT = "@media (min-width: 861px) and (max-width: 960px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"

/**
 * No strip at all: the lockup, then nav as round icon tiles clustered into frosted glass tracks (the
 * current page an ink pill with its label), a glass search tile and a glass account dock that holds the
 * scope switch, drawn as a line split by each part's share, and the signed-in person. Under 861px it
 * becomes a phone nav bar: a glass scope pill and a photo over the wash, frosted with a compact title
 * once the page scrolls.
 */
export function TopBar({
  workspace,
  searchPlaceholder,
  actions,
  user,
  onAction,
  nav,
  activeNavId,
  onNavigate,
  brand,
  title,
  onSearch,
  scopes,
  scopeId,
  onScopeChange,
  scopeLabel = "Scope",
}: TopBarProps) {
  const past = useScrolledPast(64)
  const brandName = brand?.name ?? workspace
  const tracks = clusters(nav ?? [])
  const cur = scopes?.find((x) => x.id === scopeId) ?? scopes?.[0]
  const items = scopes?.map((x) => ({ id: x.id, label: x.label, detail: x.detail, checked: x.id === cur?.id }))
  const pick = (id: string) => onScopeChange?.(id)

  return (
    <header {...stylex.props(s.root, past && s.rootOn)}>
      <span role="img" aria-label={brandName} {...stylex.props(s.lockup)}>
        {brand?.logo && <img src={brand.logo} alt="" width={28} height={28} {...stylex.props(s.logo)} />}
        <span aria-hidden {...stylex.props(s.word)}>
          {brandName}
        </span>
      </span>

      {tracks.length > 0 && (
        <nav aria-label="Main" {...stylex.props(s.nav)}>
          {tracks.map((t, i) =>
            t.group ? (
              <div key={`${t.group}-${i}`} role="group" aria-label={t.group} {...stylex.props(s.glass, s.cluster)}>
                {t.items.map((n) => (
                  <NavTile key={n.id} item={n} active={n.id === activeNavId} onNavigate={onNavigate} />
                ))}
              </div>
            ) : (
              <Fragment key={`solo-${i}`}>
                {t.items.map((n) => (
                  <NavTile key={n.id} item={n} active={n.id === activeNavId} onNavigate={onNavigate} />
                ))}
              </Fragment>
            ),
          )}
        </nav>
      )}

      <div {...stylex.props(s.right)}>
        {actions.map((a) => (
          <button
            key={a.id}
            type="button"
            title={a.label}
            aria-label={a.badge ? `${a.label}, ${a.badge} new` : a.label}
            onClick={() => onAction?.(a.id)}
            {...stylex.props(s.glass, s.tile, s.focus)}
          >
            <HugeiconsIcon icon={a.icon} size={18} strokeWidth={1.6} aria-hidden />
          </button>
        ))}
        <button type="button" title={searchPlaceholder} aria-label={searchPlaceholder} onClick={onSearch} {...stylex.props(s.glass, s.tile, s.searchTile, s.focus)}>
          <HugeiconsIcon icon={Search01Icon} size={18} strokeWidth={1.6} aria-hidden />
        </button>
        <div {...stylex.props(s.glass, s.dock)}>
          {cur && items ? (
            <ScopeMenu
              label={scopeLabel}
              items={items}
              onPick={pick}
              trigger={({ open, toggle, ref, id }) => (
                <button
                  ref={ref}
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={open}
                  aria-controls={open ? id : undefined}
                  onClick={toggle}
                  aria-label={`${scopeLabel}: ${cur.label}${cur.caption ? `, ${cur.caption}` : ""}`}
                  {...stylex.props(s.dockScope, s.focus)}
                >
                  <span {...stylex.props(s.dockTop)}>
                    <span {...stylex.props(s.dockLabel)}>{cur.label}</span>
                    <HugeiconsIcon icon={ArrowDown01Icon} size={14} strokeWidth={1.6} aria-hidden />
                  </span>
                  <ShareLine scopes={scopes ?? []} current={cur} />
                </button>
              )}
            />
          ) : (
            <span {...stylex.props(s.dockScope, s.dockStatic)}>
              <span {...stylex.props(s.dockTop)}>
                <span {...stylex.props(s.dockLabel)}>{workspace}</span>
              </span>
            </span>
          )}
          <span {...stylex.props(s.dockMe)}>
            <span {...stylex.props(s.meText)}>
              <span {...stylex.props(s.meName)}>{user.name}</span>
              <span {...stylex.props(s.meRole)}>{user.role}</span>
            </span>
            <img src={user.avatar} alt={user.name} width={44} height={44} {...stylex.props(s.photo)} />
          </span>
        </div>
      </div>

      {/* Phone nav bar: transparent over the wash, frosted with a compact title once scrolled */}
      {cur && items ? (
        <ScopeMenu
          label={scopeLabel}
          items={items}
          onPick={pick}
          xstyle={s.phoneOnly}
          trigger={({ open, toggle, ref, id }) => (
            <button
              ref={ref}
              type="button"
              aria-haspopup="menu"
              aria-expanded={open}
              aria-controls={open ? id : undefined}
              onClick={toggle}
              aria-label={`${scopeLabel}: ${cur.label}`}
              {...stylex.props(s.glass, s.scope, past && s.scopeFolded, s.focus)}
            >
              <span {...stylex.props(s.scopeIcon)}>
                <HugeiconsIcon icon={SquareLock02Icon} size={16} strokeWidth={1.6} aria-hidden />
              </span>
              {!past && (
                <>
                  <span {...stylex.props(s.scopeText)}>
                    <span {...stylex.props(s.scopeLabel)}>{cur.label}</span>
                  </span>
                  <HugeiconsIcon icon={ArrowDown01Icon} size={14} strokeWidth={1.6} aria-hidden />
                </>
              )}
            </button>
          )}
        />
      ) : (
        <span {...stylex.props(s.phoneOnly)}>
          <span {...stylex.props(s.glass, s.scope, s.scopeStatic, past && s.scopeFolded)}>
            <span {...stylex.props(s.scopeIcon)}>
              <HugeiconsIcon icon={SquareLock02Icon} size={16} strokeWidth={1.6} aria-hidden />
            </span>
            {!past && (
              <span {...stylex.props(s.scopeText)}>
                <span {...stylex.props(s.scopeLabel)}>{workspace}</span>
              </span>
            )}
          </span>
        </span>
      )}
      {title && (
        <span aria-hidden={!past} {...stylex.props(s.pTitle, past && s.pTitleOn)}>
          {title}
        </span>
      )}
      <img src={user.avatar} alt={user.name} width={40} height={40} {...stylex.props(s.pPhoto)} />
    </header>
  )
}

/** Consecutive items of one group share a track; items without a group stand alone. */
function clusters(nav: TopBarNavItem[]) {
  const out: { group?: string; items: TopBarNavItem[] }[] = []
  for (const n of nav) {
    const last = out[out.length - 1]
    if (last && n.group && last.group === n.group) last.items.push(n)
    else out.push({ group: n.group, items: [n] })
  }
  return out
}

/**
 * A nav item. The current page is an ink pill with its label; the rest are bare icons inside their
 * group's track, named by a tooltip on hover and focus.
 */
function NavTile({ item, active, onNavigate }: { item: TopBarNavItem; active: boolean; onNavigate?: (id: string) => void }) {
  if (active)
    return (
      <button type="button" aria-current="page" aria-label={item.label} onClick={() => onNavigate?.(item.id)} {...stylex.props(s.item, s.itemOn, s.focus)}>
        {item.icon && <HugeiconsIcon icon={item.icon} size={18} strokeWidth={1.6} aria-hidden />}
        <span {...stylex.props(s.onLabel, !item.icon && s.onLabelAlways)}>{item.label}</span>
      </button>
    )
  return (
    <button
      type="button"
      aria-label={item.label}
      onClick={() => onNavigate?.(item.id)}
      {...stylex.props(stylex.defaultMarker(), s.item, !item.icon && s.itemText, s.focus)}
    >
      {item.icon ? <HugeiconsIcon icon={item.icon} size={19} strokeWidth={1.5} aria-hidden /> : item.label}
      <span aria-hidden {...stylex.props(s.tip)}>
        {item.label}
        {item.group && <span {...stylex.props(s.tipGroup)}> · {item.group}</span>}
      </span>
    </button>
  )
}

/**
 * The scope as a line split by each part's share, largest first: all of it inked for the scope that
 * means everything, only the picked part's piece for one part. The caption sits beside it.
 */
function ShareLine({ scopes, current }: { scopes: NonNullable<TopBarProps["scopes"]>; current: NonNullable<TopBarProps["scopes"]>[number] }) {
  const parts = scopes.filter((x) => x.share !== undefined).sort((p, q) => (q.share ?? 0) - (p.share ?? 0))
  const all = current.share === undefined
  if (parts.length === 0 && !current.caption) return null
  return (
    <span aria-hidden {...stylex.props(s.dockLine)}>
      {parts.length > 0 && (
        <span {...stylex.props(s.split)}>
          {parts.map((x) => (
            <span key={x.id} {...stylex.props(s.piece, (all || x.id === current.id) && s.pieceOn, s.grow(x.share ?? 0))} />
          ))}
        </span>
      )}
      {current.caption && <span {...stylex.props(s.dockCaption)}>{current.caption}</span>}
    </span>
  )
}

type ScopeItem = { id: string; label: string; detail?: string; checked?: boolean }

/**
 * An anchored menu on desktop and an action sheet on the phone. Arrow keys move, Escape closes and
 * returns focus to the trigger.
 */
function ScopeMenu({
  label,
  items,
  onPick,
  trigger,
  xstyle,
}: {
  label: string
  items: ScopeItem[]
  onPick: (id: string) => void
  trigger: (p: { open: boolean; toggle: () => void; ref: RefObject<HTMLButtonElement | null>; id: string }) => ReactNode
  xstyle?: stylex.StyleXStyles
}) {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()
  const close = useCallback(() => setOpen(false), [])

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
    <div {...stylex.props(m.wrap, xstyle)}>
      {trigger({ open, toggle: () => setOpen((v) => !v), ref: btn, id })}
      {open && (
        <>
          <div aria-hidden onClick={close} {...stylex.props(m.scrim)} />
          <div ref={panel} id={id} role="menu" aria-label={label} {...stylex.props(m.panel)}>
            <p aria-hidden {...stylex.props(m.sheetTitle)}>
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
                  btn.current?.focus()
                  onPick(it.id)
                }}
                {...stylex.props(m.item, s.focus)}
              >
                <span {...stylex.props(m.text)}>
                  <span>{it.label}</span>
                  {it.detail && <span {...stylex.props(m.detail)}>{it.detail}</span>}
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

/** True once the page has scrolled past `px`: the phone bar frosts and folds. */
function useScrolledPast(px = 44) {
  const [past, setPast] = useState(false)
  useEffect(() => {
    let raf = 0
    const on = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => setPast(window.scrollY > px))
    }
    on()
    // Restored scroll positions and viewport changes don't always fire 'scroll'; check those too.
    const late = window.setTimeout(on, 120)
    window.addEventListener("scroll", on, { passive: true })
    window.addEventListener("resize", on)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(late)
      window.removeEventListener("scroll", on)
      window.removeEventListener("resize", on)
    }
  }, [px])
  return past
}

const pop = stylex.keyframes({ from: { opacity: 0, transform: "translateY(-4px)" }, to: { opacity: 1, transform: "none" } })
const up = stylex.keyframes({ from: { transform: "translateY(100%)" }, to: { transform: "none" } })

const s = stylex.create({
  root: {
    position: { default: "relative", [PHONE]: "sticky" },
    top: 0,
    zIndex: 40,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: { default: 20, [TIGHT]: 12, [PHONE]: 8 },
    paddingInline: { default: 32, [PHONE]: 16 },
    paddingTop: { default: 20, [PHONE]: "calc(8px + env(safe-area-inset-top))" },
    paddingBottom: 8,
    borderBottomWidth: { default: 0, [PHONE]: 1 },
    borderBottomStyle: "solid",
    borderBottomColor: "transparent",
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
    transitionProperty: "border-color",
    transitionDuration: { default: "240ms", [REDUCED]: "0.01ms" },
    // The phone bar's frost lives on a layer behind the content, so a sheet inside the bar still
    // pins to the screen, not to the bar.
    "::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      zIndex: -1,
      pointerEvents: "none",
      backgroundColor: "transparent",
      transitionProperty: "background-color",
      transitionDuration: { default: "240ms", [REDUCED]: "0.01ms" },
    },
  },
  rootOn: {
    borderBottomColor: { default: "transparent", [PHONE]: "#E8E7E1" },
    "::before": {
      backgroundColor: { default: "transparent", [PHONE]: "rgba(245, 244, 238, 0.82)" },
      backdropFilter: { default: "none", [PHONE]: "saturate(1.4) blur(18px)" },
      WebkitBackdropFilter: { default: "none", [PHONE]: "saturate(1.4) blur(18px)" },
    },
  },
  focus: {
    outlineColor: "#A673EE",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  lockup: { display: { default: "inline-flex", [PHONE]: "none" }, alignItems: "center", gap: 8, color: "#0E0E0C" },
  logo: { display: "block", width: 28, height: 28 },
  word: { fontSize: 20, fontWeight: 600, letterSpacing: "-0.01em", lineHeight: 1 },
  nav: { display: { default: "flex", [PHONE]: "none" }, alignItems: "center", gap: { default: 8, [COMPACT]: 6 }, flexShrink: 0 },
  /**
   * Glass over the gradient wash: a translucent white sheen with the backdrop blurred and saturated
   * behind it. No solid border: the rim is a light-catching gradient hairline (bright top-left edge,
   * faint darker bottom-right).
   */
  glass: {
    position: "relative",
    borderWidth: 0,
    backgroundColor: "transparent",
    backgroundImage: {
      default:
        "linear-gradient(180deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 48%), linear-gradient(135deg, rgba(255, 255, 255, 0.62) 0%, rgba(255, 255, 255, 0.24) 55%, rgba(255, 255, 255, 0.38) 100%)",
      ":hover":
        "linear-gradient(180deg, rgba(255, 255, 255, 0.5) 0%, rgba(255, 255, 255, 0) 48%), linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.4) 55%, rgba(255, 255, 255, 0.52) 100%)",
    },
    backdropFilter: "blur(18px) saturate(170%)",
    WebkitBackdropFilter: "blur(18px) saturate(170%)",
    "::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage:
        "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.35) 30%, rgba(255, 255, 255, 0.05) 55%, rgba(14, 14, 12, 0.07) 80%, rgba(255, 255, 255, 0.55) 100%)",
      maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
      maskClip: "content-box, border-box",
      maskOrigin: "content-box, border-box",
      maskComposite: "exclude",
      pointerEvents: "none",
    },
  },
  cluster: { display: "flex", flexShrink: 0, alignItems: "center", gap: 2, padding: 4, borderRadius: 999 },
  item: {
    position: "relative",
    flexShrink: 0,
    display: "inline-flex",
    alignItems: "center",
    height: { default: 40, [COMPACT]: 36 },
    minWidth: { default: 40, [COMPACT]: 36 },
    margin: 0,
    paddingBlock: 0,
    paddingInline: { default: 10.5, [COMPACT]: 8.5 },
    borderWidth: 0,
    borderRadius: 999,
    color: "#3A3A35",
    backgroundColor: { default: "transparent", ":hover": "rgba(255, 255, 255, 0.72)", ":focus-visible": "rgba(255, 255, 255, 0.72)" },
    font: "inherit",
    cursor: "pointer",
    whiteSpace: "nowrap",
    transitionProperty: "background-color, color",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
  },
  // An item with no glyph shows its label in the tile.
  itemText: { paddingInline: 12, fontSize: 14 },
  itemOn: {
    gap: 8,
    height: { default: 48, [COMPACT]: 44 },
    paddingLeft: { default: 15, [COMPACT]: 13 },
    paddingRight: { default: 18, [COMPACT]: 13 },
    backgroundColor: { default: "#0E0E0C", ":hover": "#2B2B27" },
    color: "#FFFFFF",
    cursor: "pointer",
  },
  onLabel: { display: { default: "inline", [COMPACT]: "none" }, fontSize: 14, fontWeight: 500 },
  onLabelAlways: { display: "inline" },
  tile: {
    width: { default: 42, [NARROW]: 38 },
    height: { default: 42, [NARROW]: 38 },
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    margin: 0,
    padding: 0,
    borderRadius: 999,
    color: "#3A3A35",
    font: "inherit",
    cursor: "pointer",
  },
  searchTile: { display: { default: "grid", [TIGHT]: "none" } },
  tip: {
    position: "absolute",
    top: "calc(100% + 8px)",
    left: "50%",
    transform: "translateX(-50%)",
    paddingBlock: 7,
    paddingInline: 12,
    borderRadius: 999,
    backgroundColor: "#0E0E0C",
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: 400,
    whiteSpace: "nowrap",
    pointerEvents: "none",
    opacity: { default: 0, [stylex.when.ancestor(":hover")]: 1, [stylex.when.ancestor(":focus")]: 1 },
    zIndex: 30,
    transitionProperty: "opacity",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
  },
  tipGroup: { color: "rgba(252, 252, 250, 0.55)" },
  right: { display: { default: "flex", [PHONE]: "none" }, alignItems: "center", gap: 10 },
  dock: {
    display: "flex",
    alignItems: "center",
    gap: { default: 6, [TIGHT]: 2 },
    height: 52,
    padding: 4,
    borderRadius: 999,
  },
  dockScope: {
    // Narrowest band: the label goes, so the share line and chevron sit side by side.
    display: { default: "grid", [TIGHT]: "flex" },
    flexDirection: "row-reverse",
    alignItems: "center",
    alignContent: "center",
    gap: { default: 6, [TIGHT]: 8 },
    height: "100%",
    margin: 0,
    paddingBlock: 1,
    paddingInline: { default: 16, [TIGHT]: 12 },
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "rgba(255, 255, 255, 0.55)" },
    color: "#0E0E0C",
    font: "inherit",
    cursor: "pointer",
    textAlign: "left",
    transitionProperty: "background-color",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
  },
  dockStatic: { backgroundColor: "transparent", cursor: "default" },
  dockTop: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 },
  dockLabel: { display: { default: "inline", [TIGHT]: "none" }, fontSize: 14, fontWeight: 500, lineHeight: 1, whiteSpace: "nowrap" },
  dockLine: { display: "flex", alignItems: "center", gap: 8 },
  split: { display: "flex", gap: 3, width: { default: 112, [TIGHT]: 48 }, height: 6 },
  piece: {
    minWidth: 6,
    borderRadius: 3,
    backgroundColor: "rgba(14, 14, 12, 0.14)",
    transitionProperty: "background-color",
    transitionDuration: { default: "240ms", [REDUCED]: "0.01ms" },
  },
  pieceOn: { backgroundColor: "#0E0E0C" },
  grow: (share: number) => ({ flexGrow: share }),
  dockCaption: { display: { default: "inline", [NARROW]: "none" }, fontSize: 11, lineHeight: 1, color: "#6B6A64", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" },
  dockMe: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    height: "100%",
    paddingLeft: { default: 14, [COMPACT]: 0 },
    borderLeftWidth: { default: 1, [COMPACT]: 0 },
    borderLeftStyle: "solid",
    borderLeftColor: "rgba(255, 255, 255, 0.8)",
  },
  photo: { width: 44, height: 44, borderRadius: 999, objectFit: "cover", backgroundColor: "#F0EFEA", flexShrink: 0 },
  meText: { display: { default: "grid", [COMPACT]: "none" }, whiteSpace: "nowrap", textAlign: "right" },
  meName: { fontSize: 14, fontWeight: 500 },
  meRole: { fontSize: 12, color: "#6B6A64" },

  phoneOnly: { display: { default: "none", [PHONE]: "inline-flex" }, minWidth: 0 },
  scope: {
    display: "inline-flex",
    alignItems: "center",
    gap: 10,
    height: 44,
    margin: 0,
    paddingBlock: 1,
    paddingLeft: 5,
    paddingRight: 14,
    minWidth: 0,
    maxWidth: "100%",
    borderRadius: 999,
    color: "#0E0E0C",
    font: "inherit",
    cursor: "pointer",
    textAlign: "left",
  },
  scopeStatic: { cursor: "default" },
  scopeFolded: { paddingLeft: 3, paddingRight: 3, gap: 0 },
  scopeIcon: { flexShrink: 0, width: 36, height: 36, display: "grid", placeItems: "center", borderRadius: 999, backgroundColor: "rgba(255, 255, 255, 0.6)" },
  scopeText: { display: { default: "grid", [TIGHT]: "none" }, minWidth: 0, lineHeight: 1.2 },
  // A label too long for the phone bar ends in an ellipsis instead of pushing the photo off.
  scopeLabel: { fontSize: 14, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", paddingBlock: 2, marginBlock: -2 },
  pTitle: {
    display: { default: "none", [PHONE]: "inline" },
    position: "absolute",
    left: "50%",
    transform: "translate(-50%, 4px)",
    fontSize: 17,
    fontWeight: 600,
    opacity: 0,
    transitionProperty: "opacity, transform",
    transitionDuration: { default: "240ms", [REDUCED]: "0.01ms" },
    pointerEvents: "none",
  },
  pTitleOn: { opacity: 1, transform: "translate(-50%, 0)" },
  pPhoto: {
    display: { default: "none", [PHONE]: "block" },
    flexShrink: 0,
    width: 40,
    height: 40,
    borderRadius: 999,
    objectFit: "cover",
    borderWidth: 2,
    borderStyle: "solid",
    borderColor: "#FCFCFA",
    backgroundColor: "#F0EFEA",
  },
})

// The scope menu: an anchored panel on desktop, an action sheet on the phone.
const m = stylex.create({
  wrap: { position: "relative", display: "inline-flex" },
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
    left: 0,
    right: { default: "auto", [PHONE]: 0 },
    minWidth: { default: 240, [PHONE]: 0 },
    borderRadius: { default: "14px", [PHONE]: "28px 28px 0 0" },
    paddingBottom: { default: 6, [PHONE]: "calc(12px + env(safe-area-inset-bottom))" },
    animationName: { default: pop, [PHONE]: up },
    animationDuration: { default: "240ms", [REDUCED]: "0.01ms" },
    animationTimingFunction: "cubic-bezier(.32,.72,0,1)",
  },
  sheetTitle: {
    display: { default: "none", [PHONE]: "block" },
    margin: 0,
    paddingInline: 12,
    paddingTop: 10,
    paddingBottom: 6,
    fontSize: 13,
    fontWeight: 400,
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
    fontWeight: 400,
    textAlign: "left",
    cursor: "pointer",
  },
  text: { flexGrow: 1, display: "grid" },
  detail: { fontSize: 12, color: "#6B6A64" },
})
