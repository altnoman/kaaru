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
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"

import type { TopUpProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"
const CUSTOM = "__custom"

/**
 * Add funds as a 440px right drawer inset 12px (desktop) or an iOS bottom sheet with detents
 * (phone): amount pills with a custom field, payment method pills, the auto reload switch and its
 * two fields on a gray well, the low balance alert field, and one black pill that names the amount.
 */
export function TopUp(props: TopUpProps) {
  if (!props.open) return null
  return <Funds {...props} />
}

function Funds({
  onOpenChange,
  title,
  subtitle,
  currency,
  presets,
  defaultPresetId,
  allowCustom,
  methods,
  defaultMethodId,
  autoReload: reload,
  onAutoReloadChange,
  lowBalanceAlert,
  note,
  onConfirm,
  presentation = "modal",
}: TopUpProps) {
  const options = [
    ...presets.map((p) => ({ id: p.id, label: p.label })),
    ...(allowCustom ? [{ id: CUSTOM, label: "Custom" }] : []),
  ]
  const [amount, setAmount] = useState(() =>
    defaultPresetId && presets.some((p) => p.id === defaultPresetId) ? defaultPresetId : (options[0]?.id ?? ""),
  )
  const [custom, setCustom] = useState("")
  const [method, setMethod] = useState(() =>
    defaultMethodId && methods.some((m) => m.id === defaultMethodId) ? defaultMethodId : (methods[0]?.id ?? ""),
  )
  const [autoReload, setAutoReload] = useState(reload?.on ?? false)
  const [threshold, setThreshold] = useState(String(reload?.threshold ?? ""))
  const [reloadAmt, setReloadAmt] = useState(String(reload?.amount ?? ""))
  const [alertAt, setAlertAt] = useState(String(lowBalanceAlert?.threshold ?? ""))

  // The switch follows the page when it flips the rule elsewhere.
  const reloadOn = reload?.on
  useEffect(() => {
    if (reloadOn !== undefined) setAutoReload(reloadOn)
  }, [reloadOn])

  const close = () => onOpenChange(false)
  const preset = presets.find((p) => p.id === amount)
  const value = amount === CUSTOM ? Number(custom) || 0 : (preset?.amount ?? 0)
  const sign = symbol(currency)
  const money = (n: number) => whole(currency, n)
  const flip = (on: boolean) => {
    setAutoReload(on)
    onAutoReloadChange?.(on)
  }

  return (
    <Sheet
      title={title}
      subtitle={subtitle}
      onClose={close}
      inline={presentation === "inline"}
      footer={
        <PrimaryButton
          disabled={value <= 0}
          onClick={() => {
            onConfirm?.({
              amount: value,
              methodId: method,
              ...(reload ? { autoReload: { on: autoReload, threshold: Number(threshold) || 0, amount: Number(reloadAmt) || 0 } } : {}),
              ...(lowBalanceAlert ? { alertBelow: Number(alertAt) || 0 } : {}),
            })
            close()
          }}
        >
          Add {money(value)}
        </PrimaryButton>
      }
    >
      {options.length > 0 ? (
        <fieldset {...stylex.props(s.group)}>
          <legend {...stylex.props(s.legend)}>Amount</legend>
          <Pills label="Amount" options={options} value={amount} onChange={setAmount} scroll />
          {amount === CUSTOM ? (
            <label {...stylex.props(s.field)}>
              <span {...stylex.props(s.fieldLabel)}>Custom amount ({sign})</span>
              <input
                inputMode="decimal"
                value={custom}
                onChange={(e) => setCustom(e.target.value.replace(/[^\d.]/g, ""))}
                placeholder="1500"
                {...stylex.props(c.focus, s.input)}
              />
            </label>
          ) : null}
        </fieldset>
      ) : null}
      {methods.length > 0 ? (
        <fieldset {...stylex.props(s.group)}>
          <legend {...stylex.props(s.legend)}>Pay with</legend>
          <Pills label="Payment method" options={methods} value={method} onChange={setMethod} />
        </fieldset>
      ) : null}
      {reload ? (
        <div {...stylex.props(s.group, s.box)}>
          <div {...stylex.props(s.switchRow)}>
            <span {...stylex.props(s.main)}>
              <span {...stylex.props(s.rowTitle)}>Auto reload</span>
              {reload.note ? <span {...stylex.props(s.rowSub)}>{reload.note}</span> : null}
            </span>
            <Switch on={autoReload} onChange={flip} label="Auto reload" />
          </div>
          {autoReload ? (
            <div {...stylex.props(s.two)}>
              <label {...stylex.props(s.field)}>
                <span {...stylex.props(s.fieldLabel)}>When the balance drops below ({sign})</span>
                <input inputMode="decimal" value={threshold} onChange={(e) => setThreshold(e.target.value.replace(/[^\d]/g, ""))} {...stylex.props(c.focus, s.input)} />
              </label>
              <label {...stylex.props(s.field)}>
                <span {...stylex.props(s.fieldLabel)}>Add ({sign})</span>
                <input inputMode="decimal" value={reloadAmt} onChange={(e) => setReloadAmt(e.target.value.replace(/[^\d]/g, ""))} {...stylex.props(c.focus, s.input)} />
              </label>
            </div>
          ) : null}
        </div>
      ) : null}
      {lowBalanceAlert ? (
        <div {...stylex.props(s.group, s.box)}>
          <label {...stylex.props(s.field)}>
            <span {...stylex.props(s.fieldLabel)}>Low balance alert below ({sign})</span>
            <input inputMode="decimal" value={alertAt} onChange={(e) => setAlertAt(e.target.value.replace(/[^\d]/g, ""))} {...stylex.props(c.focus, s.input)} />
          </label>
          {lowBalanceAlert.note ? <p {...stylex.props(s.rowSub)}>{lowBalanceAlert.note}</p> : null}
        </div>
      ) : null}
      {note ? <p {...stylex.props(s.rowSub)}>{note}</p> : null}
    </Sheet>
  )
}

/** The currency's sign for field labels, e.g. "€". */
function symbol(currency: string) {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).formatToParts(0).find((p) => p.type === "currency")?.value ?? currency
  } catch {
    return currency
  }
}

/** A whole amount in the currency, e.g. "€2,000". */
function whole(currency: string, n: number) {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n)
  } catch {
    return `${currency} ${Math.round(n).toLocaleString("en-US")}`
  }
}

/** Segmented pills: a light track, the picked option as a white pill. On the phone `scroll` makes it a sideways chip row. */
function Pills({
  label,
  options,
  value,
  onChange,
  scroll = false,
}: {
  label: string
  options: { id: string; label: string }[]
  value: string
  onChange: (id: string) => void
  scroll?: boolean
}) {
  return (
    <div role="group" aria-label={label} {...stylex.props(p.track, scroll && p.trackScroll)}>
      {options.map((o) => {
        const on = o.id === value
        return (
          <button key={o.id} type="button" aria-pressed={on} onClick={() => onChange(o.id)} {...stylex.props(c.focus, p.opt, on && p.optOn)}>
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/** An iOS-style switch with a violet track when on. */
function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} {...stylex.props(c.focus, p.sw, on && p.swOn)}>
      <span {...stylex.props(p.knob, on && p.knobOn)} />
    </button>
  )
}

/** The black pill, used once per sheet for the primary action. */
function PrimaryButton({ children, ...rest }: { children: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" {...rest} {...stylex.props(c.focus, c.primary)}>
      {children}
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
  switchRow: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 },
  main: { display: "grid", gap: 2, minWidth: 0 },
  rowTitle: { fontSize: 14, fontWeight: 500, fontVariantNumeric: "tabular-nums" },
  rowSub: { margin: 0, fontSize: 12, color: "#6B6A64", overflowWrap: "anywhere" },
  two: { display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, alignItems: "end" },
  field: { display: "grid", gap: 6 },
  fieldLabel: { fontSize: 12, color: "#6B6A64" },
  input: {
    boxSizing: "border-box",
    height: 48,
    margin: 0,
    paddingInline: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    backgroundColor: "#FCFCFA",
    font: "inherit",
    fontSize: 16,
    color: "#0E0E0C",
    width: "100%",
    fontVariantNumeric: "tabular-nums",
  },
})

/** Pills and the switch. */
const p = stylex.create({
  track: {
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "center",
    gap: 2,
    padding: { default: 4, [PHONE]: 3 },
    borderRadius: 999,
    backgroundColor: "#F0EFEA",
    maxWidth: "100%",
  },
  // The source scrolls only on the phone; with more amounts than fit, desktop scrolls the same way.
  trackScroll: {
    overflowX: "auto",
    scrollbarWidth: "none",
    overscrollBehaviorX: "contain",
  },
  opt: {
    boxSizing: "border-box",
    flexShrink: 0,
    height: { default: 34, [PHONE]: 44 },
    paddingBlock: 0,
    paddingInline: { default: 14, [PHONE]: 15 },
    borderRadius: 999,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: { default: "#6B6A64", ":hover": "#0E0E0C" },
    font: "inherit",
    fontSize: 13,
    whiteSpace: "nowrap",
    cursor: "pointer",
    touchAction: "manipulation",
    transitionProperty: "background-color, color",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
  },
  optOn: { backgroundColor: "#FCFCFA", color: "#0E0E0C" },
  sw: {
    boxSizing: "border-box",
    flexShrink: 0,
    position: "relative",
    width: 46,
    height: 28,
    padding: 0,
    borderRadius: 999,
    borderWidth: 0,
    backgroundColor: "#C9C8C0",
    cursor: "pointer",
    touchAction: "manipulation",
    transitionProperty: "background-color",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
    // A 44 px hit area around the 28 px track.
    "::before": { content: '""', position: "absolute", inset: -8 },
  },
  swOn: { backgroundColor: "#A673EE" },
  knob: {
    position: "absolute",
    top: 3,
    left: 3,
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: "#FCFCFA",
    transitionProperty: "transform",
    transitionDuration: { default: "240ms", [REDUCED]: "0.01ms" },
    transitionTimingFunction: "cubic-bezier(.32,.72,0,1)",
  },
  knobOn: { transform: "translateX(18px)" },
})

/** Focus ring, the round ghost close and the black pill. */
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
})
