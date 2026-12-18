"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { usePathname } from "next/navigation"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Menu01Icon } from "@hugeicons/core-free-icons"

import { BackToTop } from "./back-to-top"
import { RailScroller } from "./rail-scroller"
import { Sheet } from "./sheet"

const WIDE = "@media (min-width: 860px)"
const NARROW = "@media (max-width: 859px)"
const PHONE = "@media (max-width: 639px)"
const SMALL_TABLET = "@media (min-width: 640px) and (max-width: 859px)"

type Props = {
  rail: ReactNode
  toolbar?: ReactNode
  /** Right end of the toolbar row, such as the count and the per-row toggle. */
  toolbarEnd?: ReactNode
  children: ReactNode
}

/**
 * Rail on the left, content on the right. Below 860px the rail moves into a sheet, opened
 * from a pill at the start of the toolbar row. The toolbar stays pinned to the top while the grid
 * scrolls, so the filters never scroll out of reach; a hairline shows once it is pinned.
 */
export function RailLayout({ rail, toolbar, toolbarEnd, children }: Props) {
  const [open, setOpen] = useState(false)
  const [stuck, setStuck] = useState(false)
  const marker = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const side = useRef<HTMLElement>(null)
  const pathname = usePathname()
  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    const el = marker.current
    const tb = bar.current
    if (!el || !tb) return
    // Pinned once the marker above the row has scrolled past the row's own sticky offset (it
    // sits under the sticky top bar). A scroll check, since a zero-height marker made an
    // IntersectionObserver unreliable.
    // Unpinned, the row sits this far from the marker: the marker's and the row's negative
    // margins. Read from CSS rather than measured, since a reload can land already scrolled.
    const gap = parseFloat(getComputedStyle(el).marginBottom) + parseFloat(getComputedStyle(tb).marginTop)
    const check = () => {
      const offset = parseFloat(getComputedStyle(tb).top) || 0
      setStuck(el.getBoundingClientRect().top + gap < offset - 0.5)
      // The rail ends at the bottom of the screen wherever it starts, so its "more below" hint is
      // on screen before the page is scrolled too, not only once the rail is pinned at 92px.
      // Near the foot of the page it also stops where the layout ends, so the layout's bottom never
      // pushes it up under the top bar; it gets shorter instead and keeps its place at 92px.
      const rail = side.current
      if (rail && rail.offsetParent) {
        const top = Math.max(92, rail.getBoundingClientRect().top)
        const end = rail.parentElement?.getBoundingClientRect().bottom ?? window.innerHeight
        rail.style.maxHeight = `${Math.max(160, Math.min(window.innerHeight - 20, end) - top)}px`
      }
      // Where the pinned row ends, plus 8px of air, so a card that takes keyboard focus scrolls
      // clear of the row (globals.css turns it into scroll-margin under [data-rail-content]).
      document.documentElement.style.setProperty("--k-sticky", `${Math.round(offset + tb.offsetHeight + 8)}px`)
    }
    // Scroll events already arrive at most once a frame; the check is two rect reads.
    check()
    window.addEventListener("scroll", check, { passive: true })
    window.addEventListener("resize", check)
    return () => {
      window.removeEventListener("scroll", check)
      window.removeEventListener("resize", check)
      document.documentElement.style.removeProperty("--k-sticky")
    }
  }, [])

  return (
    <div {...stylex.props(styles.body)}>
      <aside ref={side} data-pinned="rail" {...stylex.props(styles.rail)}>
        <RailScroller>{rail}</RailScroller>
      </aside>
      <div data-rail-content="" {...stylex.props(styles.content)}>
        <div ref={marker} aria-hidden {...stylex.props(styles.marker)} />
        <div ref={bar} data-pinned="row" {...stylex.props(styles.toolbar, !toolbar && styles.toolbarNarrowOnly)}>
          {/* Pinned, the row is frosted like the top bar, and the frost runs up behind the bar so the
              two read as one band instead of bar, cards, white strip. It lives on this outer layer
              because the inner row scrolls sideways on narrow screens, which would clip it. */}
          {stuck ? <span aria-hidden {...stylex.props(styles.frost)} /> : null}
          <div data-no-scrollbar="" {...stylex.props(styles.toolbarRow)}>
            <button type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" {...stylex.props(styles.browse)}>
              <HugeiconsIcon icon={Menu01Icon} size={16} strokeWidth={1.6} />
              Browse
            </button>
            {toolbar}
            {toolbarEnd ? <div {...stylex.props(styles.toolbarEnd)}>{toolbarEnd}</div> : null}
          </div>
        </div>
        {children}
      </div>
      <BackToTop />
      <Sheet open={open} onClose={() => setOpen(false)} title="Browse">
        {rail}
      </Sheet>
    </div>
  )
}

const styles = stylex.create({
  body: {
    display: "grid",
    gridTemplateColumns: { default: "208px minmax(0, 1fr)", [NARROW]: "minmax(0, 1fr)" },
    columnGap: 48,
    alignItems: "start",
  },
  // Sticky beside the grid; RailScroller does the scrolling inside this height.
  rail: {
    display: { default: "flex", [NARROW]: "none" },
    flexDirection: "column",
    position: "sticky",
    // Clears the sticky top bar (72px).
    top: 92,
    maxHeight: "calc(100dvh - 112px)",
  },
  // At least a screen tall beside the rail, so a short page (a few saved parts, a narrow filter)
  // still gives the pinned rail room, and the layout's height never follows the rail's.
  content: { minWidth: 0, minHeight: { default: "calc(100dvh - 112px)", [NARROW]: 0 }, display: "flex", flexDirection: "column", gap: 24 },
  // A zero-height line right above the toolbar: once it leaves the top of the screen, the
  // toolbar is pinned.
  marker: { height: 0, marginBottom: -24 },
  toolbar: {
    position: "sticky",
    // Just under the sticky top bar (72px, 56px on phones), and below it in stacking order.
    top: { default: 72, [PHONE]: 56 },
    zIndex: 5,
    display: "block",
    minWidth: 0,
    // Bleed to the screen edges below 860px: the main column pads 20px, 16px on phones.
    marginInline: { default: 0, [SMALL_TABLET]: -20, [PHONE]: -16 },
    // Room above and below so pinned pills don't touch the screen edge or the cards.
    paddingBlock: 12,
    marginBlock: -12,
  },
  // Below 860px the controls sit in one row that scrolls sideways, edge to edge, like a pill shelf.
  toolbarRow: {
    display: "flex",
    flexWrap: { default: "wrap", [NARROW]: "nowrap" },
    alignItems: "center",
    gap: 8,
    minWidth: 0,
    overflowX: { default: "visible", [NARROW]: "auto" },
    scrollbarWidth: "none",
    // A sideways swipe at either end stays in the row, instead of the browser's back gesture.
    overscrollBehaviorX: "contain",
    paddingInline: { default: 0, [SMALL_TABLET]: 20, [PHONE]: 16 },
    // Focus rings need a little room inside the scrolling row.
    paddingBlock: { default: 0, [NARROW]: 4 },
    marginBlock: { default: 0, [NARROW]: -4 },
  },
  frost: {
    position: "absolute",
    zIndex: -1,
    insetInline: 0,
    // Up to the top of the screen (the row's own sticky offset), and a little past the row's
    // bottom, where it fades out: the cards slide under a soft edge, not a line.
    top: { default: -72, [PHONE]: -56 },
    bottom: -16,
    backgroundColor: "var(--k-bar)",
    backdropFilter: "blur(16px)",
    maskImage: "linear-gradient(to bottom, #000 calc(100% - 32px), transparent 100%)",
    pointerEvents: "none",
  },
  toolbarEnd: { display: "flex", alignItems: "center", gap: 16, flexShrink: 0, marginLeft: "auto", paddingLeft: { default: 8, [PHONE]: 0 } },
  toolbarNarrowOnly: { display: { default: "block", [WIDE]: "none" } },
  browse: {
    display: { default: "none", [NARROW]: "inline-flex" },
    flexShrink: 0,
    alignItems: "center",
    gap: 6,
    height: 32,
    paddingInline: 14,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
  },
})
