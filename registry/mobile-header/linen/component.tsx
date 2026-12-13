"use client"

import { useEffect, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { UnfoldMoreIcon } from "@hugeicons/core-free-icons"

import type { MobileHeaderProps } from "../_contract"

/**
 * An iOS frame on white: a translucent 48px bar on a half-pixel hairline. It leads with the current
 * workspace as a bare selector (the app's small mark, the name in semibold, an up-down glyph), takes
 * the small title in the middle once the large one scrolls under it, and ends with bare icon buttons
 * (a blue dot on the bell for unread) and the person's photo. Under it a 32px semibold large title
 * and one muted line.
 */
export function MobileHeader({ title, subtitle, user, brand, switcher, onSwitch, actions, onActionPress }: MobileHeaderProps) {
  const titleRef = useRef<HTMLHeadingElement>(null)
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    const el = titleRef.current
    if (!el || typeof IntersectionObserver === "undefined") return
    const io = new IntersectionObserver(([e]) => setCollapsed(!e.isIntersecting), { rootMargin: "-52px 0px 0px 0px" })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div {...stylex.props(s.root)}>
      <header {...stylex.props(s.phoneBar)}>
        {switcher ? (
          <button type="button" onClick={onSwitch} aria-label={`Switch workspace, ${switcher.label}`} {...stylex.props(s.focus, s.phoneSpace)}>
            {brand?.logo ? <img src={brand.logo} alt="" width={13} height={13} {...stylex.props(s.star)} /> : null}
            <span {...stylex.props(s.phoneSpaceName)}>{switcher.label}</span>
            <HugeiconsIcon icon={UnfoldMoreIcon} size={12} strokeWidth={1.6} aria-hidden />
          </button>
        ) : (
          <span />
        )}
        <span aria-hidden={!collapsed} {...stylex.props(s.phoneTitle, collapsed && s.phoneTitleOn)}>
          {title}
        </span>
        <span {...stylex.props(s.phoneActions)}>
          {actions?.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => onActionPress?.(a.id)}
              aria-label={a.dot ? `${a.label}, unread` : a.label}
              {...stylex.props(s.focus, s.iconBtn)}
            >
              <HugeiconsIcon icon={a.icon} size={19} strokeWidth={1.6} aria-hidden />
              {a.dot ? <span aria-hidden {...stylex.props(s.badgeDot)} /> : null}
            </button>
          ))}
          <span {...stylex.props(s.avatarBtn)} title={user.name}>
            <img src={user.avatar} alt={user.name} width={28} height={28} {...stylex.props(s.avatar)} />
          </span>
        </span>
      </header>
      <div {...stylex.props(s.large)}>
        <h1 ref={titleRef} {...stylex.props(s.largeTitle)}>
          {title}
        </h1>
        {subtitle ? <p {...stylex.props(s.pageSub)}>{subtitle}</p> : null}
      </div>
    </div>
  )
}

const s = stylex.create({
  root: { width: "100%", backgroundColor: "#FFFFFF", color: "#2A3342", fontFamily: "inherit", fontSize: 14, lineHeight: 1.45 },
  phoneBar: {
    boxSizing: "border-box",
    display: "grid",
    gridTemplateColumns: "1fr auto 1fr",
    alignItems: "center",
    gap: 8,
    position: "sticky",
    top: 0,
    zIndex: 20,
    height: "calc(48px + env(safe-area-inset-top))",
    paddingTop: "env(safe-area-inset-top)",
    paddingInline: 10,
    backgroundColor: "rgba(255,255,255,.86)",
    backdropFilter: "saturate(180%) blur(18px)",
    WebkitBackdropFilter: "saturate(180%) blur(18px)",
    borderBottomWidth: 0.5,
    borderBottomStyle: "solid",
    borderBottomColor: "rgba(42, 51, 66, 0.075)",
  },
  focus: {
    margin: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    font: "inherit",
    cursor: "pointer",
    outlineColor: "#5E88A8",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  phoneSpace: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    justifySelf: "start",
    height: 40,
    paddingBlock: 0,
    paddingInline: 6,
    color: "#2A3342",
    fontSize: 13,
    fontWeight: 600,
    minWidth: 0,
  },
  star: { display: "block", width: 13, height: 13, flexShrink: 0, borderRadius: 3 },
  phoneSpaceName: { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  phoneTitle: {
    fontSize: 15,
    fontWeight: 600,
    opacity: 0,
    transform: "translateY(4px)",
    transitionProperty: "opacity, transform",
    transitionDuration: "220ms",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    maxWidth: "40vw",
  },
  phoneTitleOn: { opacity: 1, transform: "none" },
  phoneActions: { display: "flex", alignItems: "center", justifySelf: "end" },
  iconBtn: {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    width: 40,
    height: 40,
    padding: 0,
    borderRadius: 999,
    color: "#2A3342",
  },
  badgeDot: {
    position: "absolute",
    top: 9,
    insetInlineEnd: 10,
    boxSizing: "border-box",
    width: 7,
    height: 7,
    borderRadius: 999,
    backgroundColor: "#3284F6",
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: "#FFFFFF",
  },
  avatarBtn: { display: "flex", padding: 6 },
  avatar: { display: "block", width: 28, height: 28, borderRadius: 999, objectFit: "cover", flexShrink: 0, backgroundColor: "#F4F4F5" },
  large: { display: "flex", flexDirection: "column", paddingInline: 16 },
  largeTitle: { margin: 0, paddingTop: 10, paddingBottom: 14, fontSize: 32, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.12, color: "#2A3342" },
  pageSub: { margin: 0, marginBottom: 12, fontSize: 13, color: "#5E6673", maxWidth: "80ch" },
})
