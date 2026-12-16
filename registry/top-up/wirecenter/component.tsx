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
import { Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import type { TopUpProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

const money = (currency: string, v: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 }).format(v)
const symbolOf = (currency: string) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).formatToParts(0).find((x) => x.type === "currency")?.value ?? currency

/**
 * Wirecenter's add funds sheet: a white 460px drawer floating 12px in from the right on desktop, an iOS
 * bottom sheet on the phone. Amount chips in one row (the picked one in the dark tint), a typed amount
 * for Custom, the card on file as an inset row with its note and an underlined text button, then the
 * auto reload and low balance rules, each a section with a heading, a line under it and a lime switch.
 * One stretched dark pill names the amount.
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
  allowCustom,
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
  const sym = symbolOf(currency)
  const [pick, setPick] = useState<string>(defaultPresetId ?? presets[0]?.id ?? "custom")
  const [custom, setCustom] = useState("")
  const [methodId, setMethodId] = useState(defaultMethodId ?? methods[0]?.id ?? "")
  const [autoOn, setAutoOn] = useState(autoReload?.on ?? false)
  const [threshold, setThreshold] = useState(String(autoReload?.threshold ?? ""))
  const [topUp, setTopUp] = useState(String(autoReload?.amount ?? ""))
  const [alertOn, setAlertOn] = useState(true)
  useEffect(() => {
    if (autoReload) setAutoOn(autoReload.on)
  }, [autoReload?.on]) // eslint-disable-line react-hooks/exhaustive-deps

  const value = pick === "custom" ? Number(custom) || 0 : (presets.find((x) => x.id === pick)?.amount ?? 0)
  const method = methods.find((m) => m.id === methodId) ?? methods[0]
  const flipAuto = (v: boolean) => {
    setAutoOn(v)
    onAutoReloadChange?.(v)
  }
  const cols = presets.length + (allowCustom ? 1 : 0)

  return (
    <Sheet
      title={title}
      lede={subtitle}
      onClose={close}
      inline={presentation === "inline"}
      footer={
        <Pill
          stretch
          onClick={() => {
            if (!value) return
            onConfirm?.({
              amount: value,
              methodId: method?.id ?? "",
              autoReload: autoReload ? { on: autoOn, threshold: Number(threshold) || 0, amount: Number(topUp) || 0 } : undefined,
              alertBelow: lowBalanceAlert && alertOn ? lowBalanceAlert.threshold : undefined,
            })
            close()
          }}
        >
          Add {value ? money(currency, value) : "funds"}
        </Pill>
      }
    >
      <fieldset {...stylex.props(p.fieldset)}>
        <legend {...stylex.props(p.legend)}>Amount</legend>
        <div {...stylex.props(p.chips, p.cols(cols))}>
          {presets.map((v) => (
            <button key={v.id} type="button" aria-pressed={pick === v.id} onClick={() => setPick(v.id)} {...stylex.props(p.chip, pick === v.id ? fill.ink : fill.light)}>
              {v.label}
            </button>
          ))}
          {allowCustom ? (
            <button type="button" aria-pressed={pick === "custom"} onClick={() => setPick("custom")} {...stylex.props(p.chip, pick === "custom" ? fill.ink : fill.light)}>
              Custom
            </button>
          ) : null}
        </div>
        {pick === "custom" ? (
          <label {...stylex.props(p.field)}>
            <span {...stylex.props(p.fieldLabel)}>Custom amount ({currency})</span>
            <input
              inputMode="decimal"
              value={custom}
              onChange={(e) => setCustom(e.target.value.replace(/[^\d.]/g, ""))}
              placeholder="250"
              {...stylex.props(p.input)}
            />
          </label>
        ) : null}
      </fieldset>

      {methods.length > 1 ? (
        <fieldset {...stylex.props(p.fieldset)}>
          <legend {...stylex.props(p.legend)}>Pay with</legend>
          <div role="radiogroup" aria-label="Pay with" {...stylex.props(p.list)}>
            {methods.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={methodId === m.id}
                onClick={() => setMethodId(m.id)}
                {...stylex.props(p.option, methodId === m.id && p.optionOn)}
              >
                <span {...stylex.props(p.hname)}>{m.label}</span>
                {methodId === m.id ? <HugeiconsIcon icon={Tick02Icon} size={18} strokeWidth={1.6} aria-hidden /> : null}
              </button>
            ))}
          </div>
        </fieldset>
      ) : method ? (
        <dl {...stylex.props(rw.group)}>
          <div {...stylex.props(rw.row)}>
            <dt {...stylex.props(rw.dt)}>Pay with</dt>
            <dd {...stylex.props(rw.dd)}>{method.label}</dd>
          </div>
        </dl>
      ) : null}
      {method && (method.note || methodAction) ? (
        <p {...stylex.props(p.note)}>
          {method.note}
          {method.note && methodAction ? " " : null}
          {methodAction ? (
            <button type="button" onClick={() => onMethodAction?.(method.id)} {...stylex.props(p.inline)}>
              {methodAction}
            </button>
          ) : null}
        </p>
      ) : null}

      {autoReload ? (
        <section {...stylex.props(p.group)}>
          <div {...stylex.props(p.switchRow)}>
            <div>
              <h3 {...stylex.props(p.h3)}>Auto reload</h3>
              {autoReload.note ? <p {...stylex.props(p.small)}>{autoReload.note}</p> : null}
            </div>
            <Switch label="Auto reload" checked={autoOn} onChange={flipAuto} />
          </div>
          {autoOn ? (
            <div {...stylex.props(p.pair)}>
              <label {...stylex.props(p.field)}>
                <span {...stylex.props(p.fieldLabel)}>When the balance drops below ({sym})</span>
                <input inputMode="numeric" value={threshold} onChange={(e) => setThreshold(e.target.value.replace(/\D/g, ""))} {...stylex.props(p.input)} />
              </label>
              <label {...stylex.props(p.field)}>
                <span {...stylex.props(p.fieldLabel)}>Add this amount ({sym})</span>
                <input inputMode="numeric" value={topUp} onChange={(e) => setTopUp(e.target.value.replace(/\D/g, ""))} {...stylex.props(p.input)} />
              </label>
            </div>
          ) : null}
          {note ? <p {...stylex.props(p.small)}>{note}</p> : null}
        </section>
      ) : null}

      {lowBalanceAlert ? (
        <section {...stylex.props(p.group)}>
          <div {...stylex.props(p.switchRow)}>
            <div>
              <h3 {...stylex.props(p.h3)}>Low balance alert</h3>
              <p {...stylex.props(p.small)}>
                Below {money(currency, lowBalanceAlert.threshold)}.{lowBalanceAlert.note ? ` ${lowBalanceAlert.note}` : ""}
              </p>
            </div>
            <Switch label="Low balance alert" checked={alertOn} onChange={setAlertOn} />
          </div>
        </section>
      ) : null}

      {note && !autoReload ? <p {...stylex.props(p.small)}>{note}</p> : null}
    </Sheet>
  )
}

const p = stylex.create({
  fieldset: { borderWidth: 0, padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 10, minWidth: 0 },
  legend: { fontSize: 13, fontWeight: 600, color: "#535C57", marginBottom: 8, padding: 0 },
  chips: { display: "grid", gap: 8 },
  cols: (n: number) => ({ gridTemplateColumns: `repeat(${Math.max(1, n)}, minmax(0, 1fr))` }),
  chip: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    minHeight: 48,
    borderRadius: 14,
    fontFamily: "inherit",
    fontSize: 15,
    fontWeight: 600,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    paddingInline: 6,
    outline: { default: "none", ":focus-visible": "2px solid #10161A" },
    outlineOffset: 2,
  },
  field: { display: "flex", flexDirection: "column", gap: 6, minWidth: 0, flexGrow: 1, flexBasis: 0 },
  fieldLabel: { fontSize: 13, color: "#535C57" },
  input: {
    appearance: "none",
    boxSizing: "border-box",
    height: 46,
    paddingInline: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E0E5E1",
    backgroundColor: "#FFFFFF",
    fontFamily: "inherit",
    fontSize: 16,
    color: "#10161A",
    minWidth: 0,
    width: "100%",
    outline: { default: "none", ":focus-visible": "2px solid #10161A" },
    outlineOffset: 2,
  },
  pair: { display: "flex", gap: 10, alignItems: "flex-end" },
  note: { margin: 0, fontSize: 13, color: "#535C57", marginTop: -8 },
  inline: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    cursor: "pointer",
    fontFamily: "inherit",
    fontWeight: 600,
    color: "#10161A",
    textDecorationLine: "underline",
    textUnderlineOffset: 3,
    fontSize: 13,
    minHeight: 32,
    outline: { default: "none", ":focus-visible": "2px solid #10161A" },
    outlineOffset: 2,
  },
  group: { display: "flex", flexDirection: "column", gap: 12, paddingTop: 16, borderTopWidth: 1, borderTopStyle: "solid", borderTopColor: "#ECEFEC" },
  switchRow: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 },
  h3: { margin: 0, fontSize: 15, fontWeight: 600 },
  small: { margin: 0, fontSize: 13, color: "#535C57", lineHeight: 1.45 },
  list: { display: "flex", flexDirection: "column", gap: 4 },
  hname: { fontSize: 15, fontWeight: 600 },
  option: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 56,
    paddingInline: 14,
    borderRadius: 14,
    fontFamily: "inherit",
    textAlign: "left",
    backgroundColor: { default: "transparent", ":hover": "#F1F4F1" },
    color: "#10161A",
    outline: { default: "none", ":focus-visible": "2px solid #10161A" },
    outlineOffset: 2,
  },
  optionOn: { backgroundColor: { default: "#E7ECE8", ":hover": "#E7ECE8" } },
})

/** Grouped rows (iOS inset list). */
const rw = stylex.create({
  group: { display: "flex", flexDirection: "column", borderRadius: 18, backgroundColor: "#F1F4F1", paddingInline: 14, margin: 0 },
  row: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, minHeight: 48, paddingBlock: 10, boxSizing: "border-box" },
  dt: { fontSize: 14, color: "#535C57" },
  dd: { margin: 0, fontSize: 14, fontWeight: 500, textAlign: "right", fontVariantNumeric: "tabular-nums", minWidth: 0, overflowWrap: "anywhere" },
})

/* ── Switch: a 44×26 track, lime when on, the knob turning ink ───────────────────── */
function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} {...stylex.props(sw.hit)}>
      <span {...stylex.props(sw.track, checked && sw.on)}>
        <span {...stylex.props(sw.knob, checked && sw.knobOn)} />
      </span>
    </button>
  )
}

const sw = stylex.create({
  hit: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    cursor: "pointer",
    minHeight: 44,
    minWidth: 44,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    outline: { default: "none", ":focus-visible": "2px solid #10161A" },
    outlineOffset: 2,
  },
  track: { position: "relative", width: 44, height: 26, borderRadius: 999, backgroundColor: "#E6EAE6", transition: "background-color 220ms" },
  on: { backgroundColor: "#E3E65A" },
  knob: {
    position: "absolute",
    top: 3,
    left: 3,
    width: 20,
    height: 20,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    transition: "transform 220ms cubic-bezier(.32,.72,0,1)",
  },
  knobOn: { transform: "translateX(18px)", backgroundColor: "#10161A" },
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
