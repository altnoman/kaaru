"use client"

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"

import type { DrawerProps, DrawerRow } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Wirecenter's one sheet, holding a detail: a white 460px drawer with one hairline and 28px corners,
 * floating 12px in from the right on desktop, and an iOS bottom sheet on the phone. The body stacks a
 * status mark and word, a paragraph, inset dt/dd rows (or plain rows with a second line), a section
 * with its own heading, and quiet pill links; the footer holds a dark-tint pill and a light one, each
 * stretched to share the width.
 */
export function Drawer(props: DrawerProps) {
  if (!props.open) return null
  return <Panel {...props} />
}

/** State by fill versus outline, never a traffic-light hue: lime dot, ringed lime, ink, gray outline. */
const MARK: Record<NonNullable<DrawerRow["tone"]>, "live" | "watch" | "stop" | "off"> = {
  positive: "live",
  warning: "watch",
  critical: "stop",
  neutral: "off",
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
  callout,
  rowsLabel,
  onRowAction,
  primaryActionIcon,
  status,
  links,
  onLink,
}: DrawerProps) {
  const close = () => onOpenChange(false)
  // Rows with a second line or their own action read as a list; plain label + figure rows as an inset group.
  const listed = rows.some((r) => r.detail || r.action || r.current)
  const facts = [
    ...(stats ?? []).map((st) => ({ id: `stat-${st.id}`, label: st.label, value: st.value })),
    ...(meter ? [{ id: "meter", label: meter.label, value: `${Math.round((meter.value / Math.max(1, meter.max)) * 100)}%` }] : []),
  ]
  return (
    <Sheet
      title={title}
      lede={subtitle}
      onClose={close}
      inline={presentation === "inline"}
      footer={
        primaryAction || secondaryAction ? (
          <>
            {primaryAction ? (
              <Pill
                stretch
                icon={primaryActionIcon}
                onClick={() => {
                  onPrimaryAction?.()
                }}
              >
                {primaryAction}
              </Pill>
            ) : null}
            {secondaryAction ? (
              <Pill
                tone="light"
                stretch
                onClick={() => {
                  onSecondaryAction?.()
                }}
              >
                {secondaryAction}
              </Pill>
            ) : null}
          </>
        ) : null
      }
    >
      {status ? (
        <p {...stylex.props(p.statusLine)}>
          <span aria-hidden {...stylex.props(sd.dot, sd[MARK[status.tone ?? "neutral"]])} />
          {status.label}
        </p>
      ) : null}
      {lede ? <p {...stylex.props(p.body)}>{lede}</p> : null}
      {facts.length > 0 ? (
        <dl {...stylex.props(rw.group)}>
          {facts.map((f) => (
            <div key={f.id} {...stylex.props(rw.row)}>
              <dt {...stylex.props(rw.dt)}>{f.label}</dt>
              <dd {...stylex.props(rw.dd)}>{f.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {callout ? (
        <section {...stylex.props(p.group)}>
          <span {...stylex.props(p.legend)}>{callout.eyebrow}</span>
          <h3 {...stylex.props(p.h3)}>{callout.title}</h3>
          <p {...stylex.props(p.small)}>{callout.body}</p>
        </section>
      ) : null}
      {rows.length > 0 ? (
        <div {...stylex.props(p.fieldset)}>
          {rowsLabel ? <span {...stylex.props(p.legend)}>{rowsLabel}</span> : null}
          {listed ? (
            <ul {...stylex.props(p.list)}>
              {rows.map((r) => (
                <li key={r.id} {...stylex.props(p.hrow)}>
                  <span {...stylex.props(p.htexts)}>
                    <span {...stylex.props(p.hname)}>{r.label}</span>
                    {r.detail ? <span {...stylex.props(p.small)}>{r.detail}</span> : null}
                  </span>
                  {r.current ? (
                    <span {...stylex.props(p.statusLine)}>
                      <span aria-hidden {...stylex.props(sd.dot, sd.live)} />
                      {r.current}
                    </span>
                  ) : r.action ? (
                    <Pill tone="light" icon={r.actionIcon} onClick={() => onRowAction?.(r.id)}>
                      {r.action}
                    </Pill>
                  ) : r.value ? (
                    <span {...stylex.props(p.hval)}>{r.value}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <dl {...stylex.props(rw.group)}>
              {rows.map((r) => (
                <div key={r.id} {...stylex.props(rw.row)}>
                  <dt {...stylex.props(rw.dt)}>{r.label}</dt>
                  <dd {...stylex.props(rw.dd)}>{r.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      ) : null}
      {links && links.length > 0 ? (
        <div {...stylex.props(p.linkRow)}>
          {links.map((l) => (
            <Pill key={l.id} tone="light" icon={l.icon} onClick={() => onLink?.(l.id)}>
              {l.label}
            </Pill>
          ))}
        </div>
      ) : null}
    </Sheet>
  )
}

const p = stylex.create({
  fieldset: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  legend: { fontSize: 13, fontWeight: 600, color: "#535C57", marginBottom: 6 },
  group: { display: "flex", flexDirection: "column", gap: 6, paddingTop: 16, borderTopWidth: 1, borderTopStyle: "solid", borderTopColor: "#ECEFEC" },
  h3: { margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.35 },
  small: { margin: 0, fontSize: 13, color: "#535C57", lineHeight: 1.45 },
  list: { display: "flex", flexDirection: "column", gap: 4, margin: 0, padding: 0, listStyleType: "none" },
  hrow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 56,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "#ECEFEC",
  },
  htexts: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0, textAlign: "left" },
  hname: { fontSize: 15, fontWeight: 600 },
  hval: { fontSize: 15, fontWeight: 600, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  body: { margin: 0, fontSize: 15, lineHeight: 1.55 },
  statusLine: { margin: 0, display: "flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 600, whiteSpace: "nowrap" },
  linkRow: { display: "flex", gap: 8, flexWrap: "wrap" },
})

/** Grouped rows (iOS inset list). */
const rw = stylex.create({
  group: { display: "flex", flexDirection: "column", borderRadius: 18, backgroundColor: "#F1F4F1", paddingInline: 14, margin: 0 },
  row: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    minHeight: 48,
    paddingBlock: 10,
    boxSizing: "border-box",
    borderBottomWidth: { default: 1, ":last-child": 0 },
    borderBottomStyle: "solid",
    borderBottomColor: "#E0E5E1",
  },
  dt: { fontSize: 14, color: "#535C57" },
  dd: { margin: 0, fontSize: 14, fontWeight: 500, textAlign: "right", fontVariantNumeric: "tabular-nums", minWidth: 0, overflowWrap: "anywhere" },
})

/** Status mark: live lime, watch ringed lime, stop ink, off gray outline. */
const sd = stylex.create({
  dot: { display: "inline-block", boxSizing: "border-box", width: 10, height: 10, borderRadius: 999, flexShrink: 0 },
  live: { backgroundColor: "#E3E65A" },
  watch: { backgroundColor: "#E3E65A", borderWidth: 2.5, borderStyle: "solid", borderColor: "#4E7E6B" },
  stop: { backgroundColor: "#2E544E" },
  off: { backgroundColor: "transparent", borderWidth: 1.5, borderStyle: "solid", borderColor: "#8A938D" },
})

/* ── Sheet frame ───────────────────────────────────────────────────────────────
 * One panel, two forms. Desktop: a 460px drawer floating 12px in from the right. Phone: a bottom sheet
 * with a grabber, two detents (medium 62%, large 92%), swipe down and scrim tap to close, and a sticky
 * footer above the home indicator. Focus moves in, Escape closes, focus returns to the opener.
 * Modal: a native <dialog> in the top layer holding the scrim and the panel. Inline: the panel alone. */
function Sheet({
  title,
  lede,
  onClose,
  footer,
  children,
  inline,
}: {
  title: string
  lede?: string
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

  useEffect(() => setLarge(false), [title])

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
      if (drag.current?.id === e.pointerId) setDy(Math.max(0, e.clientY - drag.current.y))
    },
    onPointerUp: (e: ReactPointerEvent) => {
      if (drag.current?.id !== e.pointerId) return
      drag.current = null
      if (dy > 90) onClose()
      else setDy(0)
    },
    onPointerCancel: () => {
      drag.current = null
      setDy(0)
    },
  }

  const inner = (
    <>
      <div {...stylex.props(sh.grabZone)} {...(inline ? {} : grab)}>
        <button
          type="button"
          aria-label={large ? "Make the sheet smaller" : "Make the sheet larger"}
          onClick={() => setLarge((v) => !v)}
          {...stylex.props(sh.grabber)}
        >
          <span {...stylex.props(sh.grabBar)} />
        </button>
      </div>
      <header {...stylex.props(sh.head)}>
        <div {...stylex.props(sh.titles)}>
          <h2 id={`${id}-t`} {...stylex.props(sh.title)}>
            {title}
          </h2>
          {lede ? <p {...stylex.props(sh.lede)}>{lede}</p> : null}
        </div>
        <button type="button" aria-label="Close" title="Close" onClick={onClose} {...stylex.props(sh.close, fill.light)}>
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
      <div ref={panelRef} tabIndex={-1} {...stylex.props(sh.panel, sh.fixed, large && sh.large, sh.drag(dy))}>
        {inner}
      </div>
    </dialog>
  )
}

const fadeIn = stylex.keyframes({ from: { opacity: 0 }, to: { opacity: 1 } })
const fromRight = stylex.keyframes({ from: { transform: "translateX(32px)", opacity: 0 }, to: { transform: "none", opacity: 1 } })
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
    zIndex: 80,
    "::backdrop": { backgroundColor: "transparent" },
  },
  scrim: { position: "absolute", inset: 0, backgroundColor: "rgba(16,22,26,.36)", animationName: fadeIn, animationDuration: "220ms" },
  panel: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#FFFFFF",
    color: "#10161A",
    fontFamily: 'var(--font-inter), Inter, ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1",
    WebkitFontSmoothing: "antialiased",
    textAlign: "left",
    outline: "none",
    overflow: "hidden",
    borderRadius: { default: "28px", [PHONE]: "28px 28px 0 0" },
    borderWidth: { default: 1, [PHONE]: 0 },
    borderStyle: "solid",
    borderColor: "#E0E5E1",
  },
  fixed: {
    position: "absolute",
    top: { default: 12, [PHONE]: "auto" },
    right: { default: 12, [PHONE]: 0 },
    bottom: { default: 12, [PHONE]: 0 },
    left: { default: "auto", [PHONE]: 0 },
    width: { default: "min(460px, calc(100vw - 24px))", [PHONE]: "100%" },
    height: { default: "auto", [PHONE]: "62dvh" },
    animationName: { default: fromRight, [PHONE]: fromBottom },
    animationDuration: "320ms",
    animationTimingFunction: "cubic-bezier(.32,.72,0,1)",
    transition: "height 320ms cubic-bezier(.32,.72,0,1)",
  },
  inline: {
    position: "relative",
    width: { default: "min(460px, 100%)", [PHONE]: "100%" },
    height: "100%",
  },
  large: { height: { default: "auto", [PHONE]: "min(92dvh, calc(100dvh - max(54px, env(safe-area-inset-top)) - 10px))" } },
  drag: (dy: number) => ({ transform: dy ? `translateY(${dy}px)` : null }),
  grabZone: { display: { default: "none", [PHONE]: "flex" }, justifyContent: "center", touchAction: "none", paddingTop: 4 },
  grabber: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    cursor: "grab",
    width: 88,
    height: 28,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    outline: { default: "none", ":focus-visible": "2px solid #10161A" },
    outlineOffset: 2,
  },
  grabBar: { width: 40, height: 5, borderRadius: 999, backgroundColor: "#E0E5E1" },
  head: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    paddingInline: { default: 24, [PHONE]: 20 },
    paddingTop: { default: 22, [PHONE]: 6 },
    paddingBottom: 12,
  },
  titles: { display: "flex", flexDirection: "column", gap: 4, minWidth: 0 },
  title: {
    margin: 0,
    fontFamily: "var(--font-urbanist), Urbanist, var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif",
    fontSize: { default: 24, [PHONE]: 22 },
    fontWeight: 600,
    letterSpacing: "-0.02em",
    lineHeight: 1.15,
  },
  lede: { margin: 0, fontSize: 14, color: "#535C57", lineHeight: 1.45 },
  close: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    width: 36,
    height: 36,
    flexShrink: 0,
    position: "relative",
    borderRadius: 999,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    "::after": { content: '""', position: "absolute", inset: -4 },
    outline: { default: "none", ":focus-visible": "2px solid #10161A" },
    outlineOffset: 2,
  },
  body: {
    flexGrow: 1,
    overflowY: "auto",
    overscrollBehavior: "contain",
    paddingInline: { default: 24, [PHONE]: 20 },
    paddingBottom: 20,
    display: "flex",
    flexDirection: "column",
    gap: 18,
  },
  foot: {
    display: "flex",
    gap: 8,
    paddingInline: { default: 24, [PHONE]: 20 },
    paddingTop: 14,
    paddingBottom: { default: 20, [PHONE]: "max(34px, env(safe-area-inset-bottom))" },
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "#ECEFEC",
  },
})

/* ── Pill button and fills (translucent over a 20px blur, no edge) ─────────────── */
function Pill({
  children,
  onClick,
  tone = "ink",
  icon,
  stretch = false,
}: {
  children: ReactNode
  onClick?: () => void
  tone?: "ink" | "light"
  icon?: IconSvgElement
  stretch?: boolean
}) {
  return (
    <button type="button" onClick={onClick} {...stylex.props(pl.base, fill[tone], stretch && pl.stretch)}>
      {icon ? <HugeiconsIcon icon={icon} size={16} strokeWidth={1.6} aria-hidden /> : null}
      {children}
    </button>
  )
}

const pl = stylex.create({
  base: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    minHeight: { default: 38, [PHONE]: 44 },
    paddingInline: 16,
    borderRadius: 999,
    fontFamily: "inherit",
    fontSize: 14,
    fontWeight: 600,
    whiteSpace: "nowrap",
    transition: "background-color 140ms, transform 140ms",
    ":active": { transform: "scale(.97)" },
    outline: { default: "none", ":focus-visible": "2px solid #10161A" },
    outlineOffset: 2,
  },
  stretch: { width: "100%" },
})

const fill = stylex.create({
  light: {
    backgroundColor: { default: "rgba(16,22,26,.05)", ":hover": "rgba(16,22,26,.09)" },
    backdropFilter: "blur(20px)",
    color: "#10161A",
  },
  ink: {
    backgroundColor: { default: "rgba(16,22,26,.86)", ":hover": "rgba(16,22,26,.76)" },
    backdropFilter: "blur(20px)",
    color: "#FFFFFF",
  },
})
