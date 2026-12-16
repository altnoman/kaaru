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

import type { DialogProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Wirecenter asks in the same sheet it shows details in: a white 460px drawer floating 12px in from the
 * right on desktop, an iOS bottom sheet on the phone. With points, the description sits under the title
 * and the points follow as a bulleted list; without, the description is the body. Critical: the safe
 * answer leads in the dark tint and the risky one follows in the light fill. Default: confirm leads.
 */
export function Dialog(props: DialogProps) {
  if (!props.open) return null
  return <Panel {...props} />
}

function Panel({
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "default",
  onConfirm,
  presentation = "modal",
  points,
}: DialogProps) {
  const close = () => onOpenChange(false)
  const confirm = () => {
    onConfirm?.()
    close()
  }
  const listed = points && points.length > 0
  return (
    <Sheet
      title={title}
      lede={listed ? description : undefined}
      onClose={close}
      inline={presentation === "inline"}
      footer={
        tone === "critical" ? (
          <>
            <Pill stretch onClick={close}>
              {cancelLabel}
            </Pill>
            <Pill tone="light" stretch onClick={confirm}>
              {confirmLabel}
            </Pill>
          </>
        ) : (
          <>
            <Pill stretch onClick={confirm}>
              {confirmLabel}
            </Pill>
            <Pill tone="light" stretch onClick={close}>
              {cancelLabel}
            </Pill>
          </>
        )
      }
    >
      {listed ? (
        <ul {...stylex.props(p.bullets)}>
          {points.map((pt, i) => (
            <li key={i}>{pt}</li>
          ))}
        </ul>
      ) : (
        <p {...stylex.props(p.body)}>{description}</p>
      )}
    </Sheet>
  )
}

const p = stylex.create({
  bullets: { display: "flex", flexDirection: "column", gap: 12, margin: 0, fontSize: 15, lineHeight: 1.5, listStyleType: "disc", paddingLeft: 20 },
  body: { margin: 0, fontSize: 15, lineHeight: 1.55 },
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
