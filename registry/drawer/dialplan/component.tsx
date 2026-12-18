"use client"

import { useId, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"

import type { DrawerProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Dialplan's detail sheet: a frosted drawer on desktop, an iOS bottom sheet on phones. The lede reads as
 * a 15px paragraph, the stats as white fact tiles two to a row, the meter as the look's slider gauge with
 * its share, and the rows as one white grouped list with hairlines: label, muted detail, tabular figure,
 * and a gray pill for a row action or a peach pill for the current one. Links are gray pills under the
 * rows. The footer puts the secondary action as a gray pill on the left and the peach primary on the
 * right, or stretches the primary alone. Callout and status lines are not drawn in this look.
 */
export function Drawer(props: DrawerProps) {
  if (!props.open) return null
  return <Panel {...props} />
}

function Panel({
  onOpenChange,
  title,
  subtitle,
  lede,
  rows,
  primaryAction,
  secondaryAction,
  onPrimaryAction,
  onSecondaryAction,
  presentation = "modal",
  stats,
  meter,
  rowsLabel,
  onRowAction,
  primaryActionIcon,
  links,
  onLink,
}: DrawerProps) {
  const close = () => onOpenChange(false)
  const pct = meter ? Math.max(0, Math.min(100, (meter.value / (meter.max || 1)) * 100)) : 0
  const footer =
    primaryAction || secondaryAction ? (
      primaryAction && secondaryAction ? (
        <>
          <Quiet onClick={onSecondaryAction}>{secondaryAction}</Quiet>
          <span {...stylex.props(d.grow)} />
          <Primary icon={primaryActionIcon} onClick={onPrimaryAction}>
            {primaryAction}
          </Primary>
        </>
      ) : primaryAction ? (
        <Primary block icon={primaryActionIcon} onClick={onPrimaryAction}>
          {primaryAction}
        </Primary>
      ) : (
        <Quiet block onClick={onSecondaryAction}>
          {secondaryAction}
        </Quiet>
      )
    ) : undefined
  return (
    <Sheet title={title} subtitle={subtitle} onClose={close} inline={presentation === "inline"} footer={footer}>
      {lede ? <p {...stylex.props(d.para)}>{lede}</p> : null}
      {stats && stats.length > 0 ? (
        <dl {...stylex.props(d.facts)}>
          {stats.map((f) => (
            <div key={f.id} {...stylex.props(d.fact)}>
              <dt {...stylex.props(d.factK)}>{f.label}</dt>
              <dd {...stylex.props(d.factV)}>{f.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {meter ? (
        <div {...stylex.props(d.cover)}>
          <div {...stylex.props(d.gauge)}>
            <span role="meter" aria-valuemin={0} aria-valuemax={meter.max} aria-valuenow={meter.value} aria-label={meter.label} {...stylex.props(d.hWrap)}>
              <span {...stylex.props(d.hTrack)}>
                <span {...stylex.props(d.hFill)} style={{ width: `${pct}%` }} />
                <span {...stylex.props(d.knob)} style={{ left: `${pct}%` }} />
              </span>
              <span aria-hidden {...stylex.props(d.ticks)}>
                <span>0%</span>
                <span>100%</span>
              </span>
            </span>
          </div>
          <span aria-hidden {...stylex.props(d.figWrap)}>
            <span {...stylex.props(d.fig)}>
              {Math.round(pct)}
              <sup {...stylex.props(d.unit)}>%</sup>
            </span>
            <span {...stylex.props(d.caption)}>{meter.label}</span>
          </span>
        </div>
      ) : null}
      {rows.length > 0 ? (
        <section {...stylex.props(d.section)}>
          {rowsLabel ? <h3 {...stylex.props(d.legend)}>{rowsLabel}</h3> : null}
          <ul {...stylex.props(d.group)}>
            {rows.map((r) => (
              <li key={r.id} {...stylex.props(d.gRow)}>
                <span {...stylex.props(d.gText)}>
                  <span>{r.label}</span>
                  {r.detail ? <span {...stylex.props(d.muted)}>{r.detail}</span> : null}
                </span>
                {r.value ? <span {...stylex.props(d.gVal)}>{r.value}</span> : null}
                {r.current ? (
                  <span {...stylex.props(d.current)}>{r.current}</span>
                ) : r.action ? (
                  <Quiet icon={r.actionIcon} ariaLabel={`${r.action}: ${r.label}`} onClick={() => onRowAction?.(r.id)}>
                    {r.action}
                  </Quiet>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {links && links.length > 0 ? (
        <div {...stylex.props(d.links)}>
          {links.map((l) => (
            <Quiet key={l.id} icon={l.icon} onClick={() => onLink?.(l.id)}>
              {l.label}
            </Quiet>
          ))}
        </div>
      ) : null}
    </Sheet>
  )
}

const d = stylex.create({
  grow: { flex: "1 1 auto" },
  para: { margin: 0, fontSize: 15, lineHeight: 1.55, maxWidth: "52ch" },
  muted: { fontSize: 12, color: "#6B6B68", display: "block" },
  facts: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, margin: 0 },
  fact: { display: "grid", gap: 4, padding: 12, borderRadius: 14, backgroundColor: "#FFFFFF", minWidth: 0 },
  factK: { fontSize: 12, color: "#6B6B68" },
  factV: { margin: 0, fontSize: 16, fontVariantNumeric: "tabular-nums" },
  section: { display: "grid", gap: 0, minWidth: 0 },
  legend: { margin: 0, fontSize: 12, fontWeight: 400, color: "#6B6B68", marginBottom: 6 },
  group: { display: "grid", margin: 0, padding: 0, listStyleType: "none", borderRadius: 14, backgroundColor: "#FFFFFF", overflow: "hidden" },
  gRow: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    width: "100%",
    boxSizing: "border-box",
    minHeight: 56,
    paddingBlock: 8,
    paddingInline: 14,
    borderBottomWidth: { default: 1, ":last-child": 0 },
    borderBottomStyle: "solid",
    borderBottomColor: "rgba(0,0,0,0.045)",
    fontSize: 14,
  },
  gText: { display: "grid", gap: 2, flex: "1 1 auto", minWidth: 0 },
  gVal: { fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  current: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 26,
    height: 20,
    paddingInline: 7,
    borderRadius: 999,
    backgroundColor: "#FDE3D3",
    color: "#232322",
    fontSize: 11,
    fontWeight: 500,
    lineHeight: 1,
    whiteSpace: "nowrap",
  },
  links: { display: "flex", flexWrap: "wrap", gap: 8 },
  cover: { display: "flex", alignItems: "flex-end", gap: 16, padding: 16, borderRadius: 14, backgroundColor: "#FFFFFF" },
  gauge: { flex: "1 1 auto", paddingBottom: 4, minWidth: 0 },
  hWrap: { display: "grid", gap: 6, minWidth: 0, width: "100%" },
  hTrack: { position: "relative", display: "block", height: 6, borderRadius: 999, backgroundColor: "#FDECE6" },
  hFill: { position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: 999, backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)" },
  knob: { position: "absolute", top: "50%", width: 20, height: 20, marginLeft: -10, marginTop: -10, borderRadius: 999, backgroundColor: "#FFFFFF", borderWidth: 1, borderStyle: "solid", borderColor: "rgba(0,0,0,0.12)", boxSizing: "border-box" },
  ticks: { display: "flex", justifyContent: "space-between", fontSize: 10, color: "#6B6B68", fontVariantNumeric: "tabular-nums" },
  figWrap: { display: "inline-grid", gap: 2, minWidth: 0, maxWidth: "45%" },
  fig: { fontWeight: 300, fontSize: 40, lineHeight: 1, letterSpacing: "-0.035em", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  unit: { fontSize: 11, fontWeight: 400, verticalAlign: "top", position: "relative", top: "0.15em", marginLeft: 3, letterSpacing: 0, color: "#6B6B68" },
  caption: { fontSize: 12, color: "#6B6B68", lineHeight: 1.3 },
})

/* ── Sheet frame ───────────────────────────────────────────────────────────────
 * One panel, two forms. Desktop: a frosted 440px drawer floating 12px in from the right with one hairline
 * and 20px corners, sliding 24px in. Phone: an iOS bottom sheet with 28px top corners and a grabber, a
 * medium detent (62%, up to 560px) and a large one (92%): drag up to expand, drag down to shrink or
 * close, tap the scrim to close. Focus moves in, Escape closes, focus returns to the opener.
 * Modal: a native <dialog> in the top layer holding the scrim and the panel. Inline: the panel alone. */
function Sheet({
  title,
  subtitle,
  onClose,
  footer,
  children,
  inline,
}: {
  title: string
  subtitle?: string
  onClose: () => void
  footer?: ReactNode
  children: ReactNode
  inline: boolean
}) {
  const id = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  useLayoutEffect(() => {
    closeRef.current = onClose
  })
  const selfClose = useRef(false)
  const [large, setLarge] = useState(false)
  const [dy, setDy] = useState(0)
  const drag = useRef<{ y: number; id: number } | null>(null)

  useLayoutEffect(() => {
    if (inline) return
    const opener = document.activeElement as HTMLElement | null
    const d = dialogRef.current
    if (d && !d.open) d.showModal()
    panelRef.current?.focus()
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prev
      if (d?.open) {
        selfClose.current = true
        d.close()
      }
      opener?.focus()
    }
  }, [inline])

  const grab = {
    onPointerDown: (e: ReactPointerEvent) => {
      drag.current = { y: e.clientY, id: e.pointerId }
      try {
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
      } catch {
        /* pointer already gone */
      }
    },
    onPointerMove: (e: ReactPointerEvent) => {
      if (drag.current?.id === e.pointerId) setDy(e.clientY - drag.current.y)
    },
    onPointerUp: (e: ReactPointerEvent) => {
      if (drag.current?.id !== e.pointerId) return
      drag.current = null
      if (dy < -40) setLarge(true)
      else if (dy > 90) {
        if (large) setLarge(false)
        else onClose()
      }
      setDy(0)
    },
    onPointerCancel: () => {
      drag.current = null
      setDy(0)
    },
  }

  const inner = (
    <>
      <div aria-hidden {...(inline ? {} : grab)} {...stylex.props(sh.grabZone)}>
        <span {...stylex.props(sh.grabber)} />
      </div>
      <header {...stylex.props(sh.head)}>
        <div {...stylex.props(sh.titles)}>
          <h2 id={`${id}-t`} {...stylex.props(sh.title)}>
            {title}
          </h2>
          {subtitle ? <p {...stylex.props(sh.subtitle)}>{subtitle}</p> : null}
        </div>
        <button type="button" aria-label="Close" title="Close" onClick={onClose} {...stylex.props(sh.close)}>
          <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={1.6} aria-hidden />
        </button>
      </header>
      <div {...stylex.props(sh.body)}>{children}</div>
      {footer ? <footer {...stylex.props(sh.foot)}>{footer}</footer> : null}
    </>
  )

  if (inline) {
    return (
      <div role="dialog" aria-labelledby={`${id}-t`} {...stylex.props(sh.panel, sh.inline)}>
        {inner}
      </div>
    )
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={`${id}-t`}
      onCancel={(e) => {
        e.preventDefault()
        closeRef.current()
      }}
      onClose={() => {
        if (selfClose.current) selfClose.current = false
        else closeRef.current()
      }}
      {...stylex.props(sh.root)}
    >
      <div aria-hidden onClick={onClose} {...stylex.props(sh.scrim)} />
      <div ref={panelRef} tabIndex={-1} {...stylex.props(sh.panel, sh.fixed, large && sh.large, dy !== 0 && sh.dragging, sh.drag(Math.max(dy, -60)))}>
        {inner}
      </div>
    </dialog>
  )
}

const fadeIn = stylex.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } })
const fromRight = stylex.keyframes({ from: { transform: "translateX(24px)", opacity: 0 }, to: { transform: "none", opacity: 1 } })
const fromBottom = stylex.keyframes({ from: { transform: "translateY(100%)" }, to: { transform: "none" } })

const sh = stylex.create({
  root: {
    position: "fixed",
    inset: 0,
    width: "100%",
    height: "100%",
    maxWidth: "none",
    maxHeight: "none",
    margin: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    overflow: "hidden",
    outline: "none",
    zIndex: 60,
    "::backdrop": { backgroundColor: "transparent" },
  },
  scrim: { position: "absolute", inset: 0, backgroundColor: "rgba(30,30,28,0.28)", animationName: fadeIn, animationDuration: "320ms" },
  panel: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "rgba(250,250,249,0.94)",
    backdropFilter: "blur(28px) saturate(1.2)",
    WebkitBackdropFilter: "blur(28px) saturate(1.2)",
    color: "#232322",
    fontFamily: "inherit",
    fontSize: 14,
    lineHeight: 1.45,
    textAlign: "left",
    outline: "none",
    overflow: "hidden",
    borderRadius: { default: "20px", [PHONE]: "28px 28px 0 0" },
    borderStyle: "solid",
    borderColor: "rgba(0,0,0,0.07)",
    borderTopWidth: 1,
    borderRightWidth: { default: 1, [PHONE]: 0 },
    borderBottomWidth: { default: 1, [PHONE]: 0 },
    borderLeftWidth: { default: 1, [PHONE]: 0 },
  },
  fixed: {
    position: "absolute",
    top: { default: 12, [PHONE]: "auto" },
    right: { default: 12, [PHONE]: 0 },
    bottom: { default: 12, [PHONE]: 0 },
    left: { default: "auto", [PHONE]: 0 },
    width: { default: "min(440px, calc(100vw - 24px))", [PHONE]: "100%" },
    height: { default: "auto", [PHONE]: "min(62dvh, 560px)" },
    animationName: { default: fromRight, [PHONE]: fromBottom },
    animationDuration: "320ms",
    animationTimingFunction: "cubic-bezier(.32,.72,0,1)",
    transitionProperty: "transform, height",
    transitionDuration: "320ms",
    transitionTimingFunction: "cubic-bezier(.32,.72,0,1)",
  },
  inline: {
    position: "relative",
    width: { default: "min(440px, 100%)", [PHONE]: "100%" },
    height: "100%",
  },
  large: { height: { default: "auto", [PHONE]: "min(92dvh, calc(100dvh - max(54px, env(safe-area-inset-top)) - 10px))" } },
  dragging: { transitionDuration: "0s" },
  drag: (dy: number) => ({ transform: dy ? `translateY(${dy}px)` : null }),
  grabZone: { display: { default: "none", [PHONE]: "grid" }, placeItems: "center", height: 22, touchAction: "none", cursor: "grab", flexShrink: 0 },
  grabber: { width: 38, height: 5, borderRadius: 999, backgroundColor: "#D3D3D0" },
  head: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    paddingTop: { default: 20, [PHONE]: 4 },
    paddingInline: 20,
    paddingBottom: 12,
    flexShrink: 0,
  },
  titles: { display: "grid", gap: 4, minWidth: 0 },
  title: { margin: 0, fontSize: 22, fontWeight: 400, letterSpacing: "-0.015em", lineHeight: 1.2 },
  subtitle: { margin: 0, fontSize: 13, color: "#6B6B68", lineHeight: 1.45 },
  close: {
    appearance: "none",
    borderWidth: 0,
    padding: 0,
    cursor: "pointer",
    display: "inline-grid",
    placeItems: "center",
    flexShrink: 0,
    width: { default: 36, [PHONE]: 44 },
    height: { default: 36, [PHONE]: 44 },
    borderRadius: 999,
    backgroundColor: { default: "#ECECEB", ":hover": "#E2E2E1" },
    color: "#232322",
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
    ":active": { transform: "scale(0.97)" },
    outline: { default: "none", ":focus-visible": "2px solid #232322" },
    outlineOffset: 2,
  },
  body: {
    flex: "1 1 auto",
    overflowY: "auto",
    overscrollBehavior: "contain",
    paddingInline: 20,
    paddingBottom: 20,
    display: "grid",
    alignContent: "start",
    gap: 16,
  },
  foot: {
    flexShrink: 0,
    display: "flex",
    gap: 10,
    alignItems: "center",
    paddingInline: 20,
    paddingTop: 14,
    paddingBottom: { default: 18, [PHONE]: "max(20px, calc(env(safe-area-inset-bottom) + 4px))" },
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "rgba(0,0,0,0.045)",
  },
})

/* ── Buttons (the look's peach primary with a sunset icon disc, gray quiet pill, underlined text) ── */
function Primary({ children, onClick, icon, block = false }: { children: ReactNode; onClick?: () => void; icon?: IconSvgElement; block?: boolean }) {
  return (
    <button type="button" onClick={onClick} {...stylex.props(bt.primary, !icon && bt.primaryBare, block && bt.block)}>
      {icon && (
        <span aria-hidden {...stylex.props(bt.disc)}>
          <HugeiconsIcon icon={icon} size={14} strokeWidth={1.6} />
        </span>
      )}
      {children}
    </button>
  )
}

function Quiet({ children, onClick, icon, block = false, ariaLabel }: { children: ReactNode; onClick?: () => void; icon?: IconSvgElement; block?: boolean; ariaLabel?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={ariaLabel} {...stylex.props(bt.quiet, block && bt.block)}>
      {icon && <HugeiconsIcon icon={icon} size={16} strokeWidth={1.6} aria-hidden />}
      {children}
    </button>
  )
}

function Text({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} {...stylex.props(bt.text)}>
      {children}
    </button>
  )
}

const bt = stylex.create({
  primary: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: { default: 44, [PHONE]: 48 },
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
    ":active": { transform: "scale(0.97)" },
    outline: { default: "none", ":focus-visible": "2px solid #232322" },
    outlineOffset: 2,
  },
  primaryBare: { paddingLeft: 20 },
  disc: { display: "grid", placeItems: "center", width: 28, height: 28, borderRadius: 999, backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)", color: "#FFFFFF", flexShrink: 0 },
  quiet: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: { default: 34, [PHONE]: 44 },
    paddingInline: { default: 14, [PHONE]: 16 },
    borderRadius: 999,
    backgroundColor: { default: "#ECECEB", ":hover": "#E2E2E1" },
    color: "#232322",
    fontFamily: "inherit",
    fontSize: { default: 13, [PHONE]: 14 },
    whiteSpace: "nowrap",
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
    ":active": { transform: "scale(0.97)" },
    outline: { default: "none", ":focus-visible": "2px solid #232322" },
    outlineOffset: 2,
  },
  text: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    cursor: "pointer",
    color: "#232322",
    fontFamily: "inherit",
    fontSize: { default: 13, [PHONE]: 14 },
    textDecorationLine: "underline",
    textDecorationColor: { default: "#A6A6A2", ":hover": "#232322" },
    textUnderlineOffset: "3px",
    whiteSpace: "nowrap",
    minHeight: { default: 24, [PHONE]: 44 },
    outline: { default: "none", ":focus-visible": "2px solid #232322" },
    outlineOffset: 2,
  },
  block: { width: "100%" },
})
