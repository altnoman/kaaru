"use client"

import { useEffect, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Add01Icon, TransactionHistoryIcon } from "@hugeicons/core-free-icons"

import type { RunwayProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const ROWS = 6
/** The drawing's width in its own units: 24 days at 14 each, whatever the horizon. */
const W = 336
const BLUR = "blur(20px)"

const LIME = "#E3E65A"
const ON_GLASS = "#F3F5F6"
const ON_GLASS_MUTED = "#CBD3D8"
const GLASS_DOT = "rgba(255,255,255,.22)"

type Day = { date: Date; balance: number; topUp: boolean; failed: boolean; expired: boolean }

function parseDay(iso: string) {
  const [y, m, d] = iso.split("-").map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

/** Day by day from today: burn, a top-up when the balance drops below the threshold, until the method stops paying. */
function project(p: RunwayProps, autoOn: boolean, days: number): Day[] {
  const start = parseDay(p.today)
  const expiry = p.autoTopUp?.expires ? parseDay(p.autoTopUp.expires) : null
  const out: Day[] = []
  let b = p.balance
  let on = autoOn && !!p.autoTopUp
  for (let i = 0; i < days; i++) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)
    if (i > 0) b -= p.burnPerDay
    let topUp = false
    let failed = false
    const expired = !!expiry && date > expiry
    if (on && p.autoTopUp && b < p.autoTopUp.threshold) {
      if (expired) {
        failed = true
        on = false // a failed charge turns the auto top-up off
      } else {
        b += p.autoTopUp.amount
        topUp = true
      }
    }
    b = Math.max(0, b)
    out.push({ date, balance: b, topUp, failed, expired })
  }
  return out
}

const md = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" })

/**
 * The smoked-glass wallet card over the night photo: the balance in a big light figure, then a
 * dot-matrix runway, one dot column per day, its height the projected balance. Lime caps mark
 * top-ups, a lime ring the one that fails, and columns go hollow once the paying method has expired.
 */
export function Runway(props: RunwayProps) {
  const {
    title,
    subtitle,
    currency,
    balance,
    burnPerDay,
    burnWindow,
    runwayDays,
    horizon = 14,
    autoTopUp,
    action,
    onAction,
    onAutoTopUpChange,
    primaryAction,
    onPrimaryAction,
  } = props
  const [auto, setAuto] = useState(autoTopUp?.enabled ?? false)
  useEffect(() => setAuto(autoTopUp?.enabled ?? false), [autoTopUp?.enabled])

  const cents = new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 2, maximumFractionDigits: 2 })
  const whole = new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 })
  const DAYS = Math.max(2, Math.round(horizon))
  const days = project(props, auto, DAYS)
  const lasts = runwayDays ?? Math.round(balance / Math.max(burnPerDay, 1))
  const max = autoTopUp ? autoTopUp.threshold + autoTopUp.amount : Math.max(balance, 1)
  const tops = days.filter((d) => d.topUp).map((d) => md(d.date))
  const fail = days.find((d) => d.failed)
  const empty = days.find((d) => d.balance <= 0)
  const expiry = autoTopUp?.expires ? parseDay(autoTopUp.expires) : null
  const summary =
    autoTopUp && auto
      ? `Projected: ${tops.length ? `top-ups around ${tops.join(", ")}` : "no top-ups in this window"}${fail ? `; the one around ${md(fail.date)} fails because the payment method expires ${expiry ? md(expiry) : ""}` : ""}${empty ? `, and the balance runs out around ${md(empty.date)}` : ""}.`
      : `Projected${autoTopUp ? " with auto top-up off" : ""}: the balance runs out around ${empty ? md(empty.date) : "later"}.`

  const marks: { i: number; text: string }[] = [{ i: 0, text: "Today" }]
  const expIdx = days.findIndex((d) => d.expired)
  if (expIdx > 0) marks.push({ i: expIdx - 1, text: `Card ends ${md(days[expIdx - 1].date)}` })
  const failIdx = days.findIndex((d) => d.failed)
  if (failIdx > 0) marks.push({ i: failIdx, text: "Top-up fails" })
  else if (!auto || !autoTopUp) {
    const e = days.findIndex((d) => d.balance <= 0)
    if (e > 0) marks.push({ i: e, text: "Runs out" })
  }

  const cw = W / DAYS
  const H = ROWS * 11 + 10
  const flip = (v: boolean) => {
    setAuto(v)
    onAutoTopUpChange?.(v)
  }

  return (
    <section aria-label={title} data-surface="dark" {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        {subtitle && <p {...stylex.props(s.lede)}>{subtitle}</p>}
      </header>

      <div {...stylex.props(s.lead)}>
        <span {...stylex.props(s.figure)}>{cents.format(balance)}</span>
        <p {...stylex.props(s.runway)}>
          About <strong {...stylex.props(s.strong)}>{lasts} {lasts === 1 ? "day" : "days"}</strong> at {whole.format(burnPerDay)} a day
          {burnWindow ? ` (${burnWindow})` : ""}
        </p>
      </div>

      <figure {...stylex.props(s.fig)}>
        <svg viewBox={`0 0 ${W} ${H + (marks.length > 2 ? 34 : 22)}`} width="100%" role="img" aria-label={summary} {...stylex.props(s.svg)}>
          {days.map((d, i) => {
            const filled = Math.max(d.balance > 0 ? 1 : 0, Math.round((d.balance / max) * ROWS))
            const x = i * cw + cw / 2
            return (
              <g key={i}>
                {Array.from({ length: ROWS }, (_, r) => {
                  const y = H - 6 - r * 11
                  const on = r < Math.min(filled, ROWS)
                  if (!on) return <circle key={r} cx={x} cy={y} r={1.3} fill={GLASS_DOT} />
                  return d.expired ? (
                    <circle key={r} cx={x} cy={y} r={2.6} fill="none" stroke={ON_GLASS_MUTED} strokeWidth={1} />
                  ) : (
                    <circle key={r} cx={x} cy={y} r={2.8} fill={ON_GLASS} opacity={0.55 + 0.45 * (r / ROWS)} />
                  )
                })}
                {d.topUp && <circle cx={x} cy={H - 6 - filled * 11 - 2} r={3.6} fill={LIME} />}
                {d.failed && <circle cx={x} cy={H - 6 - filled * 11 - 2} r={3.4} fill="none" stroke={LIME} strokeWidth={1.6} />}
              </g>
            )
          })}
          {/* Labels close together drop to a second line so they never overlap. */}
          {marks.map((m, k) => (
            <text
              key={m.text}
              x={m.i === 0 ? 2 : m.i * cw + cw / 2}
              y={H + 16 + (k > 1 && m.i - marks[k - 1].i < 8 ? 12 : 0)}
              textAnchor={m.i === 0 ? "start" : m.i > DAYS - 6 ? "end" : "middle"}
              {...stylex.props(s.tick)}
            >
              {m.text}
            </text>
          ))}
        </svg>
        <figcaption {...stylex.props(s.caption)}>{summary}</figcaption>
        {autoTopUp && (
          <div aria-hidden {...stylex.props(s.legend)}>
            <span {...stylex.props(s.key)}>
              <span {...stylex.props(s.keyTop)} />
              {auto ? `+${whole.format(autoTopUp.amount)} under ${whole.format(autoTopUp.threshold)}` : "Auto top-up off"}
            </span>
            {autoTopUp.expires && (
              <span {...stylex.props(s.key)}>
                <span {...stylex.props(s.keyHollow)} />
                Card expired
              </span>
            )}
          </div>
        )}
      </figure>

      {(primaryAction || action || autoTopUp) && (
        <div {...stylex.props(s.bar)}>
          {primaryAction && (
            <button type="button" onClick={onPrimaryAction} {...stylex.props(s.pill)}>
              <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={1.6} aria-hidden />
              {primaryAction}
            </button>
          )}
          {action && (
            <button type="button" aria-label={action} title={action} onClick={onAction} {...stylex.props(s.round)}>
              <HugeiconsIcon icon={TransactionHistoryIcon} size={18} strokeWidth={1.6} aria-hidden />
            </button>
          )}
          {autoTopUp && (
            <span {...stylex.props(s.auto)}>
              <span aria-hidden {...stylex.props(s.autoName)}>
                Auto
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={auto}
                aria-label={`Auto top-up: adds ${whole.format(autoTopUp.amount)} below ${whole.format(autoTopUp.threshold)}${autoTopUp.method ? `, ${autoTopUp.method}` : ""}`}
                onClick={() => flip(!auto)}
                {...stylex.props(s.hit)}
              >
                <span {...stylex.props(s.track, auto && s.trackOn)}>
                  <span {...stylex.props(s.knob, auto && s.knobOn)} />
                </span>
              </button>
            </span>
          )}
        </div>
      )}
    </section>
  )
}

const s = stylex.create({
  card: {
    boxSizing: "border-box",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: 16,
    minWidth: 0,
    flexGrow: 1,
    padding: { default: 20, [PHONE]: 18 },
    borderRadius: { default: 28, [PHONE]: 22 },
    overflow: "hidden",
    isolation: "isolate",
    backdropFilter: "blur(32px)",
    color: ON_GLASS,
    backgroundColor: "rgba(255,255,255,.10)",
    // A blue haze upper left and a warm one lower right, inside the glass.
    backgroundImage:
      "radial-gradient(120% 70% at 12% 18%, rgba(150,185,225,.10) 0%, transparent 62%), radial-gradient(90% 60% at 92% 96%, rgba(225,180,160,.08) 0%, transparent 70%), linear-gradient(180deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,.07) 100%)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.14)",
    fontSize: 14,
    lineHeight: 1.45,
  },
  head: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.3, color: "inherit", letterSpacing: "-0.005em" },
  lede: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "rgba(255,255,255,.85)" },
  lead: { display: "flex", flexDirection: "column", gap: 8 },
  figure: {
    fontFamily: "Urbanist, Inter, ui-sans-serif, system-ui, sans-serif",
    fontSize: { default: 52, [PHONE]: 46 },
    fontWeight: 300,
    letterSpacing: "-0.025em",
    lineHeight: 1,
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },
  runway: { margin: 0, fontSize: 14, color: ON_GLASS_MUTED },
  strong: { color: ON_GLASS, fontWeight: 600 },
  fig: { margin: 0, display: "flex", flexDirection: "column" },
  svg: { display: "block", overflow: "visible", maxHeight: 132 },
  tick: { fontSize: 10, fill: ON_GLASS_MUTED, fontWeight: 500 },
  legend: { display: "flex", gap: 12, marginTop: 8, fontSize: 12, color: ON_GLASS_MUTED, whiteSpace: "nowrap" },
  key: { display: "inline-flex", alignItems: "center", gap: 6 },
  keyTop: { width: 8, height: 8, borderRadius: 999, backgroundColor: LIME },
  keyHollow: { boxSizing: "border-box", width: 7, height: 7, borderRadius: 999, borderWidth: 1, borderStyle: "solid", borderColor: ON_GLASS_MUTED },
  caption: { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)", whiteSpace: "nowrap" },
  bar: { display: "flex", alignItems: "center", gap: 8 },
  pill: {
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
    font: "inherit",
    fontSize: 14,
    fontWeight: 600,
    whiteSpace: "nowrap",
    transition: "background-color 140ms, transform 140ms",
    transform: { default: null, ":active": "scale(.97)" },
    backgroundColor: { default: "rgba(255,255,255,.20)", ":hover": "rgba(255,255,255,.27)" },
    backdropFilter: BLUR,
    color: ON_GLASS,
    outline: { default: "none", ":focus-visible": "2px solid #F3F5F6" },
    outlineOffset: 2,
  },
  round: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    width: 38,
    height: 38,
    padding: 0,
    borderRadius: 999,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    position: "relative",
    transition: "background-color 140ms, transform 140ms",
    transform: { default: null, ":active": "scale(.95)" },
    backgroundColor: { default: "rgba(255,255,255,.10)", ":hover": "rgba(255,255,255,.16)" },
    backdropFilter: BLUR,
    color: ON_GLASS,
    // The visible circle may be 38, the hit area is larger.
    "::after": { content: '""', position: "absolute", inset: -4 },
    outline: { default: "none", ":focus-visible": "2px solid #F3F5F6" },
    outlineOffset: 2,
  },
  auto: { display: "inline-flex", alignItems: "center", gap: 8, marginLeft: "auto" },
  autoName: { fontSize: 13, fontWeight: 600, color: ON_GLASS },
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
    borderRadius: 999,
    outline: { default: "none", ":focus-visible": "2px solid #F3F5F6" },
    outlineOffset: 2,
  },
  track: { position: "relative", width: 44, height: 26, borderRadius: 999, backgroundColor: "rgba(255,255,255,.14)", transition: "background-color 220ms" },
  trackOn: { backgroundColor: LIME },
  knob: {
    position: "absolute",
    top: 3,
    left: 3,
    width: 20,
    height: 20,
    borderRadius: 999,
    backgroundColor: ON_GLASS,
    transition: "transform 220ms cubic-bezier(.32,.72,0,1)",
  },
  // A solid knob: the card behind it is translucent over the photo.
  knobOn: { transform: "translateX(18px)", backgroundColor: "#181E25" },
})
