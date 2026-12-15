"use client"

import { useEffect, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, SquareLock02Icon } from "@hugeicons/core-free-icons"

import type { MobileHeaderProps } from "../_contract"

const REDUCED = "@media (prefers-reduced-motion: reduce)"

/**
 * A transparent nav bar over the wash, a glass pill for the current scope at the start and a ringed
 * photo at the end, then a large title with one muted line under it. Once the page scrolls the bar
 * frosts, the pill folds to its lock disc and the title rises into the middle of the bar.
 *
 * Returns the bar and the title block as siblings, so the bar stays pinned for the whole page.
 */
export function MobileHeader({ title, subtitle, user, switcher, onSwitch }: MobileHeaderProps) {
  const past = useScrolledPast(64)
  return (
    <>
      <div {...stylex.props(s.bar, past && s.barOn)}>
        {switcher ? (
          <button
            type="button"
            aria-haspopup="menu"
            aria-label={switcher.label}
            onClick={onSwitch}
            {...stylex.props(s.glass, s.scope, past && s.scopeFolded, s.focus)}
          >
            <span {...stylex.props(s.scopeIcon)}>
              <HugeiconsIcon icon={SquareLock02Icon} size={16} strokeWidth={1.6} aria-hidden />
            </span>
            {!past && (
              <>
                <span {...stylex.props(s.scopeText)}>
                  <span {...stylex.props(s.scopeLabel)}>{switcher.label}</span>
                </span>
                <HugeiconsIcon icon={ArrowDown01Icon} size={14} strokeWidth={1.6} aria-hidden />
              </>
            )}
          </button>
        ) : (
          <span aria-hidden />
        )}
        <span aria-hidden={!past} {...stylex.props(s.barTitle, past && s.barTitleOn)}>
          {title}
        </span>
        <img src={user.avatar} alt={user.name} width={40} height={40} {...stylex.props(s.photo)} />
      </div>
      <div {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h1 {...stylex.props(s.h1)}>{title}</h1>
          {subtitle && <p {...stylex.props(s.sub)}>{subtitle}</p>}
        </div>
      </div>
    </>
  )
}

/** True once the page has scrolled past `px`: the large title turns into the bar's compact one. */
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

const s = stylex.create({
  bar: {
    position: "sticky",
    top: 0,
    zIndex: 40,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingInline: 16,
    paddingTop: "calc(8px + env(safe-area-inset-top))",
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "transparent",
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
    transitionProperty: "border-color",
    transitionDuration: { default: "240ms", [REDUCED]: "0.01ms" },
    // The frost lives on a layer behind the content, so a sheet opened from the bar still pins to the
    // screen, not to the bar.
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
  barOn: {
    borderBottomColor: "#E8E7E1",
    "::before": {
      backgroundColor: "rgba(245, 244, 238, 0.82)",
      backdropFilter: "saturate(1.4) blur(18px)",
      WebkitBackdropFilter: "saturate(1.4) blur(18px)",
    },
  },
  focus: {
    outlineColor: "#A673EE",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  /**
   * Glass over the wash: a translucent white sheen with the backdrop blurred and saturated behind it,
   * and a light-catching gradient hairline for a rim instead of a border.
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
    borderRadius: 999,
    color: "#0E0E0C",
    font: "inherit",
    cursor: "pointer",
    textAlign: "left",
  },
  // Scrolled: only the lock disc stays, so the compact title has the middle to itself.
  scopeFolded: { paddingLeft: 3, paddingRight: 3, gap: 0 },
  scopeIcon: { flexShrink: 0, width: 36, height: 36, display: "grid", placeItems: "center", borderRadius: 999, backgroundColor: "rgba(255, 255, 255, 0.6)" },
  scopeText: { display: "grid", minWidth: 0, lineHeight: 1.2 },
  // A label too long for the bar ends in an ellipsis instead of pushing the photo off.
  scopeLabel: { fontSize: 14, fontWeight: 500, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", paddingBlock: 2, marginBlock: -2 },
  barTitle: {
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
  barTitleOn: { opacity: 1, transform: "translate(-50%, 0)" },
  photo: {
    display: "block",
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
  head: {
    paddingInline: 16,
    paddingTop: 4,
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
  },
  titles: { display: "grid", gap: 6, paddingBottom: 18 },
  h1: { margin: 0, fontSize: 34, fontWeight: 600, letterSpacing: "-0.02em", lineHeight: 1.05 },
  sub: { margin: 0, fontSize: 15, color: "#6B6A64", maxWidth: "72ch", lineHeight: 1.45 },
})
