"use client"

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import type { DrawerProps, DrawerRow } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"

/**
 * One panel, two forms: a 440px right drawer inset 12px on desktop and an iOS bottom sheet on the
 * phone (grabber, medium and large detents, drag up to expand, drag down or tap the scrim to close,
 * footer above the home indicator). Escape closes; focus moves in and returns to the opener.
 * The body stacks a lead paragraph, figure tiles, a delivered bar, a boxed note and inset rows
 * that end in a figure, a quiet pill or an "Active" chip.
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
  callout,
  rowsLabel,
  onRowAction,
  primaryActionIcon,
}: DrawerProps) {
  const close = () => onOpenChange(false)
  const weak = meter ? meter.tone === "warning" || meter.tone === "critical" : false
  const pct = meter && meter.max > 0 ? Math.max(0, Math.min(100, (meter.value / meter.max) * 100)) : 0
  const list =
    rows.length > 0 ? (
      <ul {...stylex.props(r.list)}>
        {rows.map((row) => (
          <Row key={row.id} row={row} onAction={onRowAction} />
        ))}
      </ul>
    ) : null

  return (
    <Sheet
      title={title}
      subtitle={subtitle}
      onClose={close}
      inline={presentation === "inline"}
      footer={
        primaryAction || secondaryAction ? (
          <>
            {secondaryAction ? (
              <PillButton
                onClick={() => {
                  onSecondaryAction?.()
                  close()
                }}
              >
                {secondaryAction}
              </PillButton>
            ) : null}
            {primaryAction ? (
              <PrimaryButton icon={primaryActionIcon} onClick={onPrimaryAction}>
                {primaryAction}
              </PrimaryButton>
            ) : null}
          </>
        ) : null
      }
    >
      {lede ? <p {...stylex.props(s.lead)}>{lede}</p> : null}
      {stats && stats.length > 0 ? (
        <div {...stylex.props(s.stats)}>
          {stats.map((st) => (
            <div key={st.id} {...stylex.props(s.stat)}>
              <span {...stylex.props(r.sub)}>{st.label}</span>
              <Figure text={st.value} />
            </div>
          ))}
        </div>
      ) : null}
      {meter ? (
        <div {...stylex.props(s.track)} role="img" aria-label={meter.label}>
          <span {...stylex.props(s.trackFill, s.w(pct), weak ? s.inkStripes : s.g2)} />
        </div>
      ) : null}
      {callout ? (
        <div {...stylex.props(s.box, s.group)}>
          <span {...stylex.props(s.legend)}>{callout.eyebrow}</span>
          <p {...stylex.props(r.title)}>{callout.title}</p>
          <p {...stylex.props(r.sub)}>{callout.body}</p>
        </div>
      ) : null}
      {list && rowsLabel ? (
        <div {...stylex.props(s.group)}>
          <span {...stylex.props(s.legend)}>{rowsLabel}</span>
          {list}
        </div>
      ) : (
        list
      )}
    </Sheet>
  )
}

/** An inset grouped row: the label (and a muted line under it), then a figure, a quiet pill or the current chip. */
function Row({ row, onAction }: { row: DrawerRow; onAction?: (id: string) => void }) {
  const end = row.current ? (
    <span {...stylex.props(s.current)}>
      <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2} aria-hidden /> {row.current}
    </span>
  ) : row.action ? (
    <PillButton icon={row.actionIcon} onClick={() => onAction?.(row.id)}>
      {row.action}
    </PillButton>
  ) : null
  const value = row.value ? <span {...stylex.props(r.value)}>{row.value}</span> : null
  return (
    <li {...stylex.props(r.row)}>
      {row.detail ? (
        <span {...stylex.props(r.main)}>
          <span {...stylex.props(r.title)}>{row.label}</span>
          <span {...stylex.props(r.sub)}>{row.detail}</span>
        </span>
      ) : (
        <span {...stylex.props(r.title)}>{row.label}</span>
      )}
      {end && value ? (
        <span {...stylex.props(r.trail)}>
          {value}
          {end}
        </span>
      ) : (
        end ?? value
      )}
    </li>
  )
}

/** The digits in ink, the currency sign, "%" or "M" in muted at 0.6 size. */
function Figure({ text }: { text: string }) {
  const m = /^([^\d-+]*)([-+]?[\d.,:]+)(.*)$/.exec(text)
  const [pre, num, post] = m ? [m[1], m[2], m[3]] : ["", text, ""]
  return (
    <span {...stylex.props(s.big)}>
      {pre ? <span {...stylex.props(s.unit, s.pre)}>{pre}</span> : null}
      {num}
      {post ? <span {...stylex.props(s.unit)}>{post}</span> : null}
    </span>
  )
}

/** The black pill, used once per sheet for the primary action. */
function PrimaryButton({ children, icon, ...rest }: { children: ReactNode; icon?: IconSvgElement } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...rest} {...stylex.props(c.focus, c.primary)}>
      {icon ? <HugeiconsIcon icon={icon} size={18} strokeWidth={1.6} aria-hidden /> : null}
      {children}
    </button>
  )
}

/** A quiet pill button. */
function PillButton({ children, icon, ...rest }: { children: ReactNode; icon?: IconSvgElement } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...rest} {...stylex.props(c.focus, c.pill)}>
      {icon ? <HugeiconsIcon icon={icon} size={16} strokeWidth={1.6} aria-hidden /> : null}
      <span>{children}</span>
    </button>
  )
}

/**
 * The frame. Modal: a full-screen native <dialog> in the top layer holding the scrim and the panel.
 * Inline: the panel alone, in place, with the desktop or phone look by width and no detents.
 */
function Sheet({
  title,
  subtitle,
  onClose,
  children,
  footer,
  inline,
}: {
  title: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  inline: boolean
}) {
  const titleId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  useLayoutEffect(() => {
    closeRef.current = onClose
  })
  // Set while this component closes the dialog itself, so its own close event isn't read as a dismissal.
  const selfClose = useRef(false)
  const [large, setLarge] = useState(false)
  const [dy, setDy] = useState(0)
  const drag = useRef<{ y: number; id: number } | null>(null)
  const [shown, setShown] = useState(false)

  // Focus moves in, the page holds still, and focus goes back to whatever opened the sheet.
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

  useEffect(() => {
    if (inline) return
    const f = requestAnimationFrame(() => setShown(true))
    return () => cancelAnimationFrame(f)
  }, [inline])

  const grab = {
    onPointerDown: (e: ReactPointerEvent) => {
      drag.current = { y: e.clientY, id: e.pointerId }
      try {
        ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
      } catch {
        /* pointer gone */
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
      {inline ? (
        <div {...stylex.props(s.grabZone)}>
          <span aria-hidden {...stylex.props(s.grabber)} />
        </div>
      ) : (
        <div {...grab} {...stylex.props(s.grabZone)}>
          <button
            type="button"
            aria-label={large ? "Shrink sheet" : "Expand sheet"}
            onClick={() => setLarge((v) => !v)}
            {...stylex.props(c.focus, s.grabber)}
          />
        </div>
      )}
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 id={titleId} {...stylex.props(s.title)}>
            {title}
          </h2>
          {subtitle ? <p {...stylex.props(s.sub)}>{subtitle}</p> : null}
        </div>
        <button type="button" aria-label="Close" title="Close" onClick={onClose} {...stylex.props(c.focus, c.round)}>
          <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={1.6} aria-hidden />
        </button>
      </header>
      <div {...stylex.props(s.body)}>{children}</div>
      {footer ? <footer {...stylex.props(s.footer)}>{footer}</footer> : null}
    </>
  )

  if (inline) {
    return (
      <div role="dialog" aria-labelledby={titleId} {...stylex.props(s.panel, s.inline)}>
        {inner}
      </div>
    )
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        closeRef.current()
      }}
      onClose={() => {
        if (selfClose.current) selfClose.current = false
        else closeRef.current()
      }}
      {...stylex.props(s.root)}
    >
      <div aria-hidden onClick={onClose} {...stylex.props(s.scrim, shown && s.scrimOn)} />
      <div
        ref={panelRef}
        tabIndex={-1}
        {...stylex.props(s.panel, s.fixed, large && s.large, shown && s.panelOn, dy !== 0 && s.dragging, s.drag(dy))}
      >
        {inner}
      </div>
    </dialog>
  )
}

const s = stylex.create({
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
    outlineStyle: "none",
    "::backdrop": { backgroundColor: "transparent" },
  },
  scrim: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(14, 14, 12, 0.32)",
    opacity: 0,
    transitionProperty: "opacity",
    transitionDuration: { default: "320ms", [REDUCED]: "0.01ms" },
  },
  scrimOn: { opacity: 1 },
  panel: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    backgroundColor: "#FCFCFA",
    borderColor: "#E8E7E1",
    borderStyle: "solid",
    borderWidth: { default: 1, [PHONE]: "1px 1px 0" },
    borderRadius: { default: "22px", [PHONE]: "28px 28px 0 0" },
    outlineStyle: "none",
    overscrollBehavior: "contain",
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
    WebkitFontSmoothing: "antialiased",
    textAlign: "left",
  },
  // Desktop: a right drawer. Phone: a bottom sheet at the medium detent.
  fixed: {
    position: "absolute",
    top: { default: 12, [PHONE]: "auto" },
    right: { default: 12, [PHONE]: 0 },
    bottom: { default: 12, [PHONE]: 0 },
    left: { default: "auto", [PHONE]: 0 },
    width: { default: 440, [PHONE]: "auto" },
    maxWidth: { default: null, [PHONE]: 600 },
    marginInline: { default: 0, [PHONE]: "auto" },
    height: { default: "auto", [PHONE]: "58dvh" },
    transform: { default: "translateX(24px)", [PHONE]: "translateY(100%)" },
    opacity: { default: 0, [PHONE]: 1 },
    transitionProperty: "transform, opacity, height",
    transitionDuration: { default: "320ms", [REDUCED]: "0.01ms" },
    transitionTimingFunction: "cubic-bezier(.32,.72,0,1)",
  },
  inline: {
    position: "relative",
    width: { default: 440, [PHONE]: "100%" },
    maxWidth: { default: "100%", [PHONE]: 600 },
    marginInline: { default: 0, [PHONE]: "auto" },
    height: "100%",
  },
  panelOn: { transform: "none", opacity: 1 },
  large: { height: { default: "auto", [PHONE]: "92dvh" } },
  dragging: { transitionDuration: "0s" },
  drag: (dy: number) => ({ translate: `0 ${dy > 0 ? dy : dy / 3}px` }),
  grabZone: { display: { default: "none", [PHONE]: "flex" }, justifyContent: "center", paddingTop: 6, touchAction: "none" },
  grabber: {
    display: "block",
    boxSizing: "border-box",
    width: 44,
    height: 22,
    borderWidth: 0,
    padding: 0,
    backgroundColor: "transparent",
    cursor: "grab",
    position: "relative",
    "::after": { content: '""', position: "absolute", left: 4, right: 4, top: 8, height: 5, borderRadius: 999, backgroundColor: "#C9C8C0" },
  },
  head: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    paddingTop: { default: 20, [PHONE]: 6 },
    paddingInline: 20,
    paddingBottom: 12,
  },
  titles: { display: "grid", gap: 2 },
  title: { margin: 0, fontSize: { default: 20, [PHONE]: 22 }, fontWeight: 500, letterSpacing: "-0.01em" },
  sub: { margin: 0, fontSize: 13, color: "#6B6A64" },
  body: {
    flexGrow: 1,
    overflowY: "auto",
    overscrollBehavior: "contain",
    paddingInline: 20,
    paddingBottom: 20,
    display: "grid",
    alignContent: "start",
    gap: 16,
  },
  footer: {
    display: { default: "flex", [PHONE]: "grid" },
    gridAutoFlow: "column",
    gridAutoColumns: "1fr",
    gap: 8,
    justifyContent: "flex-end",
    paddingInline: 20,
    paddingTop: 12,
    paddingBottom: { default: 20, [PHONE]: "calc(16px + env(safe-area-inset-bottom))" },
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "#E8E7E1",
  },

  group: { display: "grid", gap: 10, minWidth: 0, borderWidth: 0, margin: 0, padding: 0 },
  box: { padding: 16, borderRadius: 14, backgroundColor: "#F0EFEA" },
  legend: { fontSize: 11, fontWeight: 500, letterSpacing: "0.08em", textTransform: "uppercase", color: "#6B6A64", marginBottom: 2, padding: 0 },
  lead: { margin: 0, fontSize: 15, lineHeight: 1.55 },
  stats: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 },
  stat: { display: "grid", gap: 8, padding: 16, borderRadius: 14, backgroundColor: "#F0EFEA" },
  big: { fontSize: 36, fontWeight: 300, letterSpacing: "-0.03em", lineHeight: 1, fontVariantNumeric: "tabular-nums" },
  unit: { color: "#6B6A64", fontSize: "0.6em", marginLeft: 2 },
  pre: { marginLeft: 0, marginRight: 2 },
  track: { height: 14, borderRadius: 999, backgroundColor: "#F0EFEA", overflow: "hidden" },
  trackFill: { display: "block", height: "100%", borderRadius: 999 },
  w: (pct: number) => ({ width: `${pct}%` }),
  inkStripes: { backgroundImage: "repeating-linear-gradient(90deg, #6B6A64 0 2px, #E2E1DA 2px 5px)" },
  g2: { backgroundColor: "#8C8B84" },
  current: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 32,
    paddingInline: 12,
    borderRadius: 999,
    backgroundColor: "#FBE0F0",
    fontSize: 13,
    whiteSpace: "nowrap",
  },
})

/** Inset grouped rows (48px, 54px on the phone, hairlines between). */
const r = stylex.create({
  list: { display: "grid", marginTop: -6, marginBottom: 0, marginInline: 0, padding: 0, listStyle: "none" },
  row: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    alignItems: "center",
    columnGap: 12,
    minHeight: { default: 48, [PHONE]: 54 },
    paddingBlock: 6,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: { default: "#E8E7E1", ":first-child": "transparent" },
  },
  main: { display: "grid", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 14, fontWeight: 500, fontVariantNumeric: "tabular-nums" },
  sub: { margin: 0, fontSize: 12, color: "#6B6A64", overflowWrap: "anywhere" },
  value: { fontSize: 14, fontVariantNumeric: "tabular-nums", textAlign: "right" },
  trail: { display: "flex", alignItems: "center", gap: 6 },
})

/** The round ghost close, the quiet pill and the black pill. */
const c = stylex.create({
  focus: {
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: 2,
    outlineColor: "#A673EE",
    outlineOffset: 2,
  },
  round: {
    boxSizing: "border-box",
    flexShrink: 0,
    width: { default: 40, [PHONE]: 44 },
    height: { default: 40, [PHONE]: 44 },
    display: "inline-grid",
    placeItems: "center",
    padding: 0,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    backgroundColor: { default: "transparent", ":hover": "#F0EFEA" },
    color: "#0E0E0C",
    cursor: "pointer",
    touchAction: "manipulation",
    transitionProperty: "background-color, transform",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
    transform: { default: null, ":active": "scale(0.97)" },
  },
  primary: {
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: { default: 44, [PHONE]: 50 },
    paddingInline: 20,
    borderRadius: 999,
    borderWidth: 0,
    backgroundColor: { default: "#0E0E0C", ":hover": "#2B2B27" },
    color: "#FFFFFF",
    font: "inherit",
    fontSize: 14,
    fontWeight: 500,
    whiteSpace: "nowrap",
    cursor: "pointer",
    touchAction: "manipulation",
    transform: { default: null, ":active": "scale(0.97)" },
    transitionProperty: "background-color, transform",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
  },
  pill: {
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: { default: 40, [PHONE]: 44 },
    paddingInline: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    backgroundColor: { default: "#FCFCFA", ":hover": "#F0EFEA" },
    color: "#0E0E0C",
    font: "inherit",
    fontSize: 13,
    whiteSpace: "nowrap",
    cursor: "pointer",
    touchAction: "manipulation",
    transform: { default: null, ":active": "scale(0.97)" },
  },
})
