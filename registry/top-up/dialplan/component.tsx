"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import type { TopUpProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Dialplan's add funds sheet: a frosted drawer on desktop, an iOS bottom sheet on phones. A big light
 * 48px amount field with a muted currency sign over a hairline, presets three to a row as white tiles
 * (the pick turns pale peach with a rose edge), "Pay with" as white radio rows with a glyph and a check,
 * the auto top-up as a white row with the sunset switch, and one peach button that names the amount.
 */
export function TopUp(props: TopUpProps) {
  if (!props.open) return null
  return <Panel {...props} />
}

function Panel({
  onOpenChange,
  title,
  subtitle,
  currency,
  presets,
  defaultPresetId,
  methods,
  defaultMethodId,
  autoReload,
  onAutoReloadChange,
  lowBalanceAlert,
  note,
  onConfirm,
  presentation = "modal",
  methodAction,
  onMethodAction,
}: TopUpProps) {
  const close = () => onOpenChange(false)
  const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n)
  const sign = new Intl.NumberFormat("en-US", { style: "currency", currency }).formatToParts(0).find((x) => x.type === "currency")?.value ?? currency
  const first = presets.find((x) => x.id === defaultPresetId) ?? presets[0]
  const [amount, setAmount] = useState(String(first?.amount ?? ""))
  const [method, setMethod] = useState(defaultMethodId ?? methods[0]?.id ?? "")
  const [auto, setAuto] = useState(autoReload?.on ?? false)
  useEffect(() => {
    if (autoReload) setAuto(autoReload.on)
  }, [autoReload?.on]) // eslint-disable-line react-hooks/exhaustive-deps
  const n = Number(amount.replace(/[^\d.]/g, ""))
  const ok = n > 0
  const name = useId()
  const picked = methods.find((m) => m.id === method)
  return (
    <Sheet
      title={title}
      subtitle={subtitle}
      onClose={close}
      inline={presentation === "inline"}
      footer={
        <Primary
          block
          onClick={() => {
            if (!ok) return
            onConfirm?.({
              amount: n,
              methodId: method,
              autoReload: autoReload ? { on: auto, threshold: autoReload.threshold, amount: autoReload.amount } : undefined,
              alertBelow: lowBalanceAlert?.threshold,
            })
            close()
          }}
        >
          {ok ? `Add ${money(n)}` : "Enter an amount"}
        </Primary>
      }
    >
      <label {...stylex.props(t.amount)}>
        <span {...stylex.props(t.amountCur)}>{sign}</span>
        <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} aria-label={`Amount in ${currency}`} aria-invalid={!ok} {...stylex.props(t.amountInput)} />
      </label>
      <div {...stylex.props(t.presets)}>
        {presets.map((p) => (
          <button key={p.id} type="button" aria-pressed={n === p.amount} onClick={() => setAmount(String(p.amount))} {...stylex.props(t.preset, n === p.amount && t.presetOn)}>
            <span {...stylex.props(t.presetV)}>{p.label}</span>
            {p.detail ? <span {...stylex.props(t.presetL)}>{p.detail}</span> : null}
          </button>
        ))}
      </div>
      <fieldset {...stylex.props(t.fieldset)}>
        <legend {...stylex.props(t.legend)}>Pay with</legend>
        {methods.map((m) => (
          <label key={m.id} {...stylex.props(t.radio, method === m.id && t.radioOn)}>
            <input type="radio" name={name} checked={method === m.id} onChange={() => setMethod(m.id)} {...stylex.props(t.radioInput)} />
            {m.icon ? <HugeiconsIcon icon={m.icon} size={18} strokeWidth={1.6} aria-hidden /> : null}
            <span {...stylex.props(t.radioLabel)}>
              {m.label}
              {m.note ? <span {...stylex.props(t.muted)}>{m.note}</span> : null}
            </span>
            {method === m.id && <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={1.6} aria-hidden />}
          </label>
        ))}
        {methodAction && picked ? (
          <span {...stylex.props(t.methodAction)}>
            <Text onClick={() => onMethodAction?.(picked.id)}>{methodAction}</Text>
          </span>
        ) : null}
      </fieldset>
      {autoReload ? (
        <div {...stylex.props(t.switchRow)}>
          <span {...stylex.props(t.switchText)}>
            <span>Auto top-up</span>
            <span {...stylex.props(t.muted)}>
              Add {money(autoReload.amount)} when funds drop below {money(autoReload.threshold)}
              {autoReload.note ? `. ${autoReload.note}` : ""}
            </span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={auto}
            aria-label="Auto top-up"
            onClick={() => {
              setAuto(!auto)
              onAutoReloadChange?.(!auto)
            }}
            {...stylex.props(t.switch, auto && t.switchOn)}
          >
            <span aria-hidden {...stylex.props(t.knob, auto && t.knobOn)} />
          </button>
        </div>
      ) : null}
      {lowBalanceAlert ? (
        <div {...stylex.props(t.switchRow)}>
          <span {...stylex.props(t.switchText)}>
            <span>Low balance email below {money(lowBalanceAlert.threshold)}</span>
            {lowBalanceAlert.note ? <span {...stylex.props(t.muted)}>{lowBalanceAlert.note}</span> : null}
          </span>
        </div>
      ) : null}
      {note ? <p {...stylex.props(t.note)}>{note}</p> : null}
    </Sheet>
  )
}

const t = stylex.create({
  muted: { fontSize: 12, color: "#6B6B68", display: "block" },
  note: { margin: 0, fontSize: 12, color: "#6B6B68", lineHeight: 1.45 },
  amount: { display: "flex", alignItems: "baseline", gap: 4, paddingBlock: 6, borderBottomWidth: 1, borderBottomStyle: "solid", borderBottomColor: "rgba(0,0,0,0.07)" },
  amountCur: { fontSize: 22, fontWeight: 300, color: "#6B6B68" },
  amountInput: {
    appearance: "none",
    borderWidth: 0,
    outline: "none",
    backgroundColor: "transparent",
    width: "100%",
    minWidth: 0,
    padding: 0,
    fontFamily: "inherit",
    fontSize: 48,
    fontWeight: 300,
    letterSpacing: "-0.035em",
    color: "#232322",
    fontVariantNumeric: "tabular-nums",
  },
  presets: { display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 },
  preset: {
    appearance: "none",
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: "transparent",
    cursor: "pointer",
    display: "grid",
    alignContent: "start",
    gap: 2,
    padding: 12,
    minHeight: 64,
    borderRadius: 14,
    backgroundColor: { default: "#FFFFFF", ":hover": "#F4F4F3" },
    color: "#232322",
    fontFamily: "inherit",
    textAlign: "left",
    outline: { default: "none", ":focus-visible": "2px solid #232322" },
    outlineOffset: 2,
  },
  presetOn: { backgroundColor: { default: "#FDECE6", ":hover": "#FDECE6" }, borderColor: "#E0438F" },
  presetV: { fontSize: 15, fontVariantNumeric: "tabular-nums" },
  presetL: { fontSize: 11, color: "#6B6B68", lineHeight: 1.3 },
  fieldset: { borderWidth: 0, margin: 0, padding: 0, display: "grid", gap: 6, minWidth: 0 },
  legend: { fontSize: 12, color: "#6B6B68", marginBottom: 6, padding: 0 },
  radio: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: 12,
    minHeight: 52,
    paddingInline: 14,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    cursor: "pointer",
    fontSize: 14,
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: "transparent",
    outline: { default: "none", ":has(:focus-visible)": "2px solid #232322" },
    outlineOffset: 2,
  },
  radioOn: { backgroundColor: "#FDECE6", borderColor: "#E0438F" },
  radioInput: { position: "absolute", opacity: 0, width: 1, height: 1 },
  radioLabel: { flex: "1 1 auto", display: "grid", gap: 2 },
  methodAction: { display: "flex", justifyContent: "flex-end" },
  switchRow: { display: "flex", alignItems: "center", gap: 12, padding: 14, borderRadius: 14, backgroundColor: "#FFFFFF" },
  switchText: { display: "grid", gap: 2, flex: "1 1 auto", fontSize: 14 },
  switch: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    position: "relative",
    flexShrink: 0,
    width: { default: 46, [PHONE]: 51 },
    height: { default: 28, [PHONE]: 31 },
    borderRadius: 999,
    backgroundColor: "#ECECEB",
    transitionProperty: "background-color",
    transitionDuration: "220ms",
    padding: 0,
    "::before": { content: '""', position: "absolute", inset: -8 },
    outline: { default: "none", ":focus-visible": "2px solid #232322" },
    outlineOffset: 2,
  },
  switchOn: { backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)" },
  knob: {
    position: "absolute",
    top: 3,
    left: 3,
    width: { default: 22, [PHONE]: 25 },
    height: { default: 22, [PHONE]: 25 },
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    transitionProperty: "transform",
    transitionDuration: "220ms",
    transitionTimingFunction: "cubic-bezier(.32,.72,0,1)",
  },
  knobOn: { transform: { default: "translateX(18px)", [PHONE]: "translateX(20px)" } },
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
