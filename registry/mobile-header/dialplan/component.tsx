"use client"

import { useEffect, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Add01Icon } from "@hugeicons/core-free-icons"

import type { MobileHeaderProps } from "../_contract"

/** True once the page has scrolled past `y`. */
function useScrolledPast(y: number) {
  const [past, setPast] = useState(false)
  useEffect(() => {
    const on = () => setPast(window.scrollY > y)
    on()
    window.addEventListener("scroll", on, { passive: true })
    return () => window.removeEventListener("scroll", on)
  }, [y])
  return past
}

/*
 * The phone's large-title header on a soft gray canvas: a sticky bar holding only the owner's round
 * photo, then the large title, the subtitle as one sentence, and the action as a full-width peach pill
 * with its plus in a small sunset disc. Once the title scrolls under, the bar turns to blurred frosted
 * glass with a hairline and the compact title fades up into its middle.
 */
export function MobileHeader({ title, subtitle, user, action, onAction }: MobileHeaderProps) {
  const compact = useScrolledPast(70)
  return (
    <>
      <header {...stylex.props(s.bar, compact && s.barOn)}>
        <div {...stylex.props(s.row)}>
          <span aria-hidden={!compact} {...stylex.props(s.small, compact && s.smallOn)}>
            {title}
          </span>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={user.avatar} alt={user.name} width={40} height={40} {...stylex.props(s.photo)} />
        </div>
      </header>
      <div {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h1 {...stylex.props(s.h1)}>{title}</h1>
          {subtitle && <p {...stylex.props(s.sub)}>{subtitle}</p>}
        </div>
        {action && (
          <button type="button" onClick={onAction} {...stylex.props(s.primary)}>
            <span aria-hidden {...stylex.props(s.disc)}>
              <HugeiconsIcon icon={Add01Icon} size={14} strokeWidth={1.6} />
            </span>
            {action}
          </button>
        )}
      </div>
    </>
  )
}

const s = stylex.create({
  bar: {
    display: "block",
    position: "sticky",
    top: 0,
    zIndex: 30,
    paddingTop: "env(safe-area-inset-top, 0px)",
    paddingInline: 16,
    paddingBottom: 8,
    backgroundColor: "transparent",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "transparent",
    transitionProperty: "background-color",
    transitionDuration: "220ms",
    color: "#232322",
  },
  barOn: {
    backgroundColor: "rgba(244,244,243,0.78)",
    backdropFilter: "blur(24px) saturate(1.3)",
    WebkitBackdropFilter: "blur(24px) saturate(1.3)",
    borderBottomColor: "rgba(0,0,0,0.045)",
  },
  row: { display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10, minHeight: 48, position: "relative" },
  small: {
    position: "absolute",
    left: "50%",
    top: "50%",
    transform: "translate(-50%, -30%)",
    fontSize: 17,
    fontWeight: 500,
    whiteSpace: "nowrap",
    opacity: 0,
    pointerEvents: "none",
    transitionProperty: "opacity, transform",
    transitionDuration: "220ms",
  },
  smallOn: { opacity: 1, transform: "translate(-50%, -50%)" },
  photo: { width: 40, height: 40, borderRadius: 999, objectFit: "cover", backgroundColor: "#ECECEB", flexShrink: 0, display: "block" },
  head: { display: "flex", flexDirection: "column", alignItems: "stretch", gap: 16, paddingInline: 20, paddingTop: 6, color: "#232322" },
  titles: { display: "grid", gap: 6, minWidth: 0 },
  h1: { margin: 0, fontSize: 34, fontWeight: 500, letterSpacing: "-0.02em", lineHeight: 1.1 },
  sub: { margin: 0, fontSize: 15, lineHeight: 1.45 },
  primary: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    width: "100%",
    height: 48,
    paddingLeft: 8,
    paddingRight: 20,
    borderRadius: 999,
    backgroundColor: { default: "#FDE3D3", ":hover": "#FBD5C0" },
    color: "#232322",
    fontFamily: "inherit",
    fontSize: 14,
    fontWeight: 500,
    whiteSpace: "nowrap",
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
    transform: { default: null, ":active": "scale(0.97)" },
  },
  disc: {
    display: "grid",
    placeItems: "center",
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)",
    color: "#FFFFFF",
    flexShrink: 0,
  },
})
