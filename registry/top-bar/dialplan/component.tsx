"use client"

import { useId } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Home01Icon } from "@hugeicons/core-free-icons"

import type { TopBarProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const NARROW = "@media (max-width: 1200px)"

/** The routing-loom mark: three threads gather at one heddle and leave as two, white on a sunset tile. */
function Mark({ size }: { size: number }) {
  const id = `dp-mark-${useId().replace(/:/g, "")}`
  return (
    <svg width={size} height={size} viewBox="-4 -4 32 32" aria-hidden focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E0438F" />
          <stop offset="0.55" stopColor="#F2556A" />
          <stop offset="1" stopColor="#F7712B" />
        </linearGradient>
      </defs>
      <rect x={-4} y={-4} width={32} height={32} rx={8} fill={`url(#${id})`} />
      <path d="M3 6.5C7 6.5 8 11 11 12M3 12H11M3 17.5C7 17.5 8 13 11 12" fill="none" stroke="#FFFFFF" strokeWidth={2.1} strokeLinecap="round" />
      <path d="M12 4a1.4 1.4 0 0 1 1.4 1.4v13.2a1.4 1.4 0 0 1-2.8 0V5.4A1.4 1.4 0 0 1 12 4z" fill="#FFFFFF" />
      <path d="M13.5 12C16 12 17 8 21 7.5M13.5 12C16 12 17 16 21 16.5" fill="none" stroke="#FFFFFF" strokeWidth={2.1} strokeLinecap="round" opacity={0.75} />
    </svg>
  )
}

/*
 * A light top bar straight on the canvas: the sunset mark and wordmark, the nav as frosted icon squares
 * with the current page opened into a white tile with its label, and one frosted capsule at the right
 * holding the account tools, a hairline and the owner in a thin sunset ring with name and role.
 * Hidden on phones, where the phone header and tab bar take over. The search field is not drawn.
 */
export function TopBar({ workspace, actions, user, onAction, nav = [], activeNavId, onNavigate, brand }: TopBarProps) {
  const name = brand?.name ?? workspace
  return (
    <header {...stylex.props(s.top)}>
      <span role="img" aria-label={name} {...stylex.props(s.lockup)}>
        {brand?.logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={brand.logo} alt="" width={24} height={24} {...stylex.props(s.logo)} />
        ) : (
          <Mark size={24} />
        )}
        <span aria-hidden {...stylex.props(s.word)}>
          {name}
        </span>
      </span>
      <nav aria-label="Main" {...stylex.props(s.nav)}>
        {nav.map((n) =>
          n.id === activeNavId ? (
            <a key={n.id} href="#main" aria-current="page" onClick={() => onNavigate?.(n.id)} {...stylex.props(s.square, s.navLive)}>
              <HugeiconsIcon icon={n.icon ?? Home01Icon} size={18} strokeWidth={1.6} aria-hidden />
              {n.label}
            </a>
          ) : (
            <button key={n.id} type="button" aria-label={n.label} title={n.label} onClick={() => onNavigate?.(n.id)} {...stylex.props(s.square, s.navItem, !n.icon && s.navText)}>
              {n.icon ? <HugeiconsIcon icon={n.icon} size={18} strokeWidth={1.6} aria-hidden /> : n.label}
            </button>
          ),
        )}
      </nav>
      <div aria-hidden {...stylex.props(s.mid)} />
      <div {...stylex.props(s.dock)}>
        {actions.map((x, k) => (
          <button
            key={x.id}
            type="button"
            aria-label={x.badge ? `${x.label}, ${x.badge} new` : x.label}
            title={x.label}
            onClick={() => onAction?.(x.id)}
            {...stylex.props(s.tool, actions.length >= 3 && k === 1 && s.hideNarrow)}
          >
            <HugeiconsIcon icon={x.icon} size={18} strokeWidth={1.6} aria-hidden />
          </button>
        ))}
        {actions.length > 0 && <span aria-hidden {...stylex.props(s.rule)} />}
        <span {...stylex.props(s.me)}>
          <span {...stylex.props(s.ring)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={user.avatar} alt={`${user.name}, ${user.role}`} width={36} height={36} {...stylex.props(s.photo)} />
          </span>
          <span {...stylex.props(s.meText)}>
            <span {...stylex.props(s.meName)}>{user.name.split(" ")[0]}</span>
            <span {...stylex.props(s.meRole)}>{user.role}</span>
          </span>
        </span>
      </div>
    </header>
  )
}

const s = stylex.create({
  top: {
    display: { default: "flex", [PHONE]: "none" },
    alignItems: "center",
    gap: { default: 20, [NARROW]: 12 },
    paddingInline: { default: 24, [NARROW]: 16 },
    paddingBlock: 16,
    color: "#232322",
  },
  lockup: { display: "inline-flex", alignItems: "center", gap: 9, color: "#232322", flexShrink: 0 },
  logo: { width: 24, height: 24, borderRadius: 6, display: "block" },
  word: { fontSize: 17, fontWeight: 500, letterSpacing: "-0.02em", lineHeight: 1, whiteSpace: "nowrap" },
  nav: { display: "flex", alignItems: "center", gap: 6, marginLeft: { default: 24, [NARROW]: 4 }, minWidth: 0 },
  square: {
    appearance: "none",
    borderWidth: 0,
    display: "inline-grid",
    placeItems: "center",
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.82)",
    color: "#232322",
    flexShrink: 0,
    fontFamily: "inherit",
    textDecoration: "none",
    outlineOffset: 2,
  },
  navLive: { display: "inline-flex", alignItems: "center", gap: 10, width: "auto", paddingInline: 16, backgroundColor: "#FFFFFF", fontSize: 14, fontWeight: 400, whiteSpace: "nowrap" },
  navItem: { opacity: { default: 0.85, ":hover": 1 }, cursor: "pointer" },
  /** A nav item with no glyph shows its label in the same square, widened. */
  navText: { width: "auto", paddingInline: 16, fontSize: 14, whiteSpace: "nowrap" },
  mid: { flex: "1 1 auto", minWidth: 0 },
  dock: {
    display: "flex",
    alignItems: "center",
    gap: 2,
    flexShrink: 0,
    padding: 4,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.62)",
    backdropFilter: "blur(14px)",
  },
  tool: {
    appearance: "none",
    borderWidth: 0,
    display: "inline-grid",
    placeItems: "center",
    width: 44,
    height: 44,
    borderRadius: 999,
    color: "#232322",
    opacity: 0.8,
    cursor: "pointer",
    backgroundColor: { default: "transparent", ":hover": "#FFFFFF" },
    transitionProperty: "background-color",
    transitionDuration: "140ms",
  },
  hideNarrow: { display: { default: "inline-grid", [NARROW]: "none" } },
  rule: { width: 1, height: 22, marginInline: 6, backgroundColor: "rgba(35,35,34,0.1)" },
  me: { display: "flex", alignItems: "center", gap: 10, paddingRight: { default: 14, [NARROW]: 0 } },
  ring: { display: "inline-grid", padding: 2, borderRadius: 999, backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)" },
  photo: {
    width: 36,
    height: 36,
    display: "block",
    objectFit: "cover",
    backgroundColor: "#ECECEB",
    borderRadius: 999,
    borderWidth: 2,
    borderStyle: "solid",
    borderColor: "#FFFFFF",
    boxSizing: "content-box",
  },
  meText: { display: { default: "grid", [NARROW]: "none" }, lineHeight: 1.15 },
  meName: { fontSize: 13, fontWeight: 500, color: "#232322" },
  meRole: { fontSize: 11, color: "#6B6B68" },
})
