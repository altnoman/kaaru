"use client"

import { useEffect, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Add01Icon, ArrowDown01Icon } from "@hugeicons/core-free-icons"

import type { MobileHeaderProps } from "../_contract"

/*
 * Night phone header over a photo, like a native nav bar: the workspace pill on the left, the actions
 * and the owner's photo in one frosted capsule on the right, then the large light title and its line.
 * Once the page scrolls under it the bar takes a blurred smoked fill with one hairline and the compact
 * title fades in at its center.
 */
export function MobileHeader({ title, subtitle, user, action, onAction, brand, switcher, onSwitch, actions = [], onActionPress }: MobileHeaderProps) {
  const past = useScrolledPast(56)
  return (
    <div {...stylex.props(styles.wrap)}>
      <div {...stylex.props(styles.bar, past && styles.barOn)}>
        {switcher ? (
          <button type="button" onClick={onSwitch} aria-haspopup="dialog" {...stylex.props(styles.scopePill)}>
            <span {...stylex.props(styles.scopeText)}>{switcher.label}</span>
            <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={1.6} aria-hidden />
          </button>
        ) : brand ? (
          <span {...stylex.props(styles.brand)}>
            {brand.logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={brand.logo} alt="" width={30} height={30} {...stylex.props(styles.logo)} />
            ) : null}
            <span {...stylex.props(styles.scopeText)}>{brand.name}</span>
          </span>
        ) : (
          <span />
        )}
        <span aria-hidden={!past} {...stylex.props(styles.ptitle, past && styles.ptitleOn)}>
          {title}
        </span>
        <div {...stylex.props(styles.right)}>
          <span {...stylex.props(styles.pair)}>
            {actions.map((a) => (
              <button
                key={a.id}
                type="button"
                aria-label={a.dot ? `${a.label}, unread` : a.label}
                onClick={() => onActionPress?.(a.id)}
                {...stylex.props(styles.pairBtn)}
              >
                <HugeiconsIcon icon={a.icon} size={22} strokeWidth={1.6} aria-hidden />
              </button>
            ))}
            {action ? (
              <button type="button" aria-label={action} onClick={onAction} {...stylex.props(styles.pairBtn)}>
                <HugeiconsIcon icon={Add01Icon} size={22} strokeWidth={1.6} aria-hidden />
              </button>
            ) : null}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={user.avatar} alt={user.name} width={38} height={38} {...stylex.props(styles.photo)} />
          </span>
        </div>
      </div>
      <div {...stylex.props(styles.head)}>
        <h1 {...stylex.props(styles.h1)}>{title}</h1>
        {subtitle ? <p {...stylex.props(styles.sub)}>{subtitle}</p> : null}
      </div>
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

const styles = stylex.create({
  wrap: { display: "flex", flexDirection: "column", color: "#F3F5F6", fontFamily: "inherit" },
  bar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    position: "sticky",
    top: 0,
    zIndex: 30,
    paddingTop: 8,
    paddingBottom: 8,
    paddingInline: 16,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "transparent",
    transition: "background-color 220ms, border-color 220ms",
  },
  barOn: {
    backgroundColor: "rgba(20,28,40,.45)",
    backdropFilter: "blur(18px)",
    WebkitBackdropFilter: "blur(18px)",
    borderBottomColor: "rgba(255,255,255,.14)",
  },
  scopePill: {
    appearance: "none",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    minHeight: 44,
    maxWidth: "44vw",
    paddingInline: 14,
    borderRadius: 999,
    borderWidth: 0,
    backgroundColor: "rgba(255,255,255,.10)",
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    font: "inherit",
    fontSize: 14,
    fontWeight: 600,
    color: "#F3F5F6",
    outlineColor: "#FFFFFF",
    outlineOffset: 2,
    transform: { default: null, ":active": "scale(.97)" },
  },
  brand: { display: "inline-flex", alignItems: "center", gap: 8, minWidth: 0, maxWidth: "44vw", fontSize: 14, fontWeight: 600 },
  logo: { display: "block", width: 30, height: 30, borderRadius: 8, flexShrink: 0 },
  scopeText: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  ptitle: {
    position: "absolute",
    left: "50%",
    transform: "translateX(-50%)",
    fontSize: 17,
    fontWeight: 600,
    opacity: 0,
    transition: "opacity 220ms",
    pointerEvents: "none",
    whiteSpace: "nowrap",
  },
  ptitleOn: { opacity: 1 },
  right: { display: "flex", alignItems: "center", gap: 8 },
  pair: {
    display: "inline-flex",
    alignItems: "center",
    gap: 2,
    padding: 3,
    borderRadius: 999,
    backgroundColor: { default: "rgba(255,255,255,.10)", ":hover": "rgba(255,255,255,.16)" },
    backdropFilter: "blur(20px)",
    WebkitBackdropFilter: "blur(20px)",
    color: "#F3F5F6",
  },
  pairBtn: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    width: 38,
    height: 38,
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
  photo: { display: "block", width: 38, height: 38, borderRadius: 999, objectFit: "cover", flexShrink: 0, backgroundColor: "rgba(255,255,255,.12)" },
  head: { display: "flex", flexDirection: "column", gap: 8, paddingInline: 16, paddingTop: 4, paddingBottom: 4, minWidth: 0 },
  h1: {
    margin: 0,
    fontFamily: '"Urbanist", ui-sans-serif, system-ui, sans-serif',
    fontSize: 34,
    fontWeight: 600,
    letterSpacing: "-0.035em",
    lineHeight: 1.05,
  },
  sub: { margin: 0, fontSize: 15, lineHeight: 1.6, color: "#F3F5F6", textWrap: "pretty" },
})
