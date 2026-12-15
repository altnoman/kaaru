"use client"

import { useId, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

import type { RunwayProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
/** The drawing's own units; it stretches to the plot. */
const VW = 1000
const VH = 300

/** Balance after each day of the horizon at the current burn, with auto reload stepping in. */
function project(balance: number, burn: number, days: number, reload: { on: boolean; threshold: number; amount: number }) {
  const out: { bal: number; reloaded: boolean }[] = [{ bal: balance, reloaded: false }]
  let b = balance
  for (let i = 1; i < days; i++) {
    b -= burn
    let reloaded = false
    if (reload.on && b < reload.threshold) {
      b += reload.amount
      reloaded = true
    }
    out.push({ bal: Math.max(0, b), reloaded })
  }
  return out
}

/** Tieline's wallet: the balance in dot-matrix figures, its runway drawn day by day with the reload jump, and both rules as sentences under it. */
export function Runway({
  title,
  subtitle,
  currency,
  balance,
  burnPerDay,
  burnWindow,
  runwayDays,
  today,
  horizon = 14,
  autoTopUp,
  lowBalanceAlert,
  note,
  action,
  onAction,
  onAutoTopUpChange,
  onEditAlert,
}: RunwayProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const [autoReload, setAutoReload] = useState(autoTopUp?.enabled ?? false)
  const reloadOn = !!autoTopUp && autoReload

  const DAYS = Math.max(2, Math.round(horizon))
  const [y, m, d] = today.split("-").map(Number)
  const start = Date.UTC(y, (m || 1) - 1, d || 1)
  const dayLabel = (i: number) => new Date(start + i * 864e5).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })
  // The balance with the currency's own minor units (cents for EUR and USD), every other amount whole.
  const money = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n)
  const whole = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency, minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n)

  const days = project(balance, burnPerDay, DAYS, { on: reloadOn, threshold: autoTopUp?.threshold ?? 0, amount: autoTopUp?.amount ?? 0 })
  const reloadDay = days.findIndex((x) => x.reloaded)
  const emptyDay = days.findIndex((x) => x.bal === 0)
  const [sign, digits] = [money(balance).replace(/[\d.,\s]/g, ""), money(balance).replace(/[^\d.,]/g, "")]
  const runway = runwayDays ?? (burnPerDay > 0 ? Math.round(balance / burnPerDay) : null)
  const span = DAYS === 14 ? "the next two weeks" : `the next ${DAYS} days`

  const amount = autoTopUp?.amount ?? 0
  const outlook = reloadOn
    ? reloadDay > 0
      ? `Auto reload adds ${whole(amount)} around ${dayLabel(reloadDay)}`
      : `No reload needed in ${span}`
    : emptyDay > 0
      ? `Runs out around ${dayLabel(emptyDay)}${autoTopUp ? " with auto reload off" : ""}`
      : `Lasts past ${span}`

  // The picture: end-of-day balances joined by lines; on a reload day the line dips to the
  // pre-reload low, then jumps up, so the crossing that triggers it is visible.
  const top = Math.max(...days.map((x) => x.bal), lowBalanceAlert?.threshold ?? 0) * 1.08 || 1
  const xPct = (i: number) => (i / (DAYS - 1)) * 100
  const yPct = (v: number) => (1 - Math.max(0, v) / top) * 100
  const pts: string[] = []
  days.forEach((x, i) => {
    const px = (xPct(i) / 100) * VW
    if (x.reloaded) pts.push(`${px} ${(yPct(x.bal - amount) / 100) * VH}`)
    pts.push(`${px} ${(yPct(x.bal) / 100) * VH}`)
  })
  const line = `M ${pts.join(" L ")}`
  const fillId = `${uid}-runway-fill`
  const jumpId = `${uid}-glyph-jump`

  const flip = () => {
    const next = !autoReload
    setAutoReload(next)
    onAutoTopUpChange?.(next)
  }

  return (
    <section aria-labelledby={`${uid}-h`} {...stylex.props(styles.card)}>
      <header {...stylex.props(styles.head)}>
        <div {...stylex.props(styles.titles)}>
          <h2 id={`${uid}-h`} {...stylex.props(styles.title)}>
            {title}
          </h2>
          {subtitle && <p {...stylex.props(styles.sub)}>{subtitle}</p>}
        </div>
        {action && (
          <div {...stylex.props(styles.action)}>
            <button type="button" aria-label={action} title={action} onClick={onAction} {...stylex.props(styles.round, styles.focus)}>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} strokeWidth={1.6} aria-hidden />
            </button>
          </div>
        )}
      </header>

      <div {...stylex.props(styles.hero)}>
        <p {...stylex.props(styles.balance)} aria-label={`Balance ${money(balance)}`}>
          <span aria-hidden {...stylex.props(styles.sign)}>
            {sign}
          </span>
          <span aria-hidden {...stylex.props(styles.dots)}>
            {digits}
          </span>
        </p>
        <p {...stylex.props(styles.runwayLine)}>
          <span {...stylex.props(styles.runwayDays)}>{runway ?? "∞"}</span>
          <span>
            days of runway at {whole(burnPerDay)} a day
            {burnWindow && <span {...stylex.props(styles.muted)}> · {burnWindow}</span>}
          </span>
        </p>
      </div>

      <figure {...stylex.props(styles.chart)} aria-label={`Projected balance for the next ${DAYS} days. ${outlook}.`}>
        <div {...stylex.props(styles.plot)}>
          <svg viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="none" aria-hidden {...stylex.props(styles.svg)}>
            <defs>
              <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#8C8B84" stopOpacity="0.2" />
                <stop offset="0.7" stopColor="#8C8B84" stopOpacity="0.05" />
                <stop offset="1" stopColor="#8C8B84" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${line} L ${VW} ${VH} L 0 ${VH} Z`} fill={`url(#${fillId})`} />
            <path d={line} fill="none" stroke="#A3A29B" strokeWidth="1.75" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          {/* The two rules are levels on the picture: crossing one sends the email, crossing the other reloads. */}
          {lowBalanceAlert && <span aria-hidden {...stylex.props(styles.level, styles.levelAlert, styles.top(yPct(lowBalanceAlert.threshold)))} />}
          {autoTopUp && autoReload && <span aria-hidden {...stylex.props(styles.level, styles.levelReload, styles.top(yPct(autoTopUp.threshold)))} />}
          {/* Today, the reload as a pink jump, or where the money runs out. */}
          <span aria-hidden title={`Today: ${money(balance)}`} {...stylex.props(styles.dot, styles.dotToday, styles.left(0), styles.top(yPct(days[0].bal)))} />
          <span aria-hidden {...stylex.props(styles.dot, styles.dotEnd, styles.left(100), styles.top(yPct(days[DAYS - 1].bal)))} />
          {reloadDay > 0 && (
            <>
              <span
                aria-hidden
                {...stylex.props(
                  styles.jump,
                  styles.left(xPct(reloadDay)),
                  styles.top(yPct(days[reloadDay].bal)),
                  styles.tall(yPct(days[reloadDay].bal - amount) - yPct(days[reloadDay].bal)),
                )}
              />
              <span aria-hidden {...stylex.props(styles.dot, styles.dotDip, styles.left(xPct(reloadDay)), styles.top(yPct(days[reloadDay].bal - amount)))} />
              <span aria-hidden {...stylex.props(styles.chip, styles.left(xPct(reloadDay)), styles.top(yPct(days[reloadDay].bal)))}>
                +{whole(amount)}
              </span>
            </>
          )}
          {!reloadOn && emptyDay > 0 && (
            <span aria-hidden {...stylex.props(styles.chip, styles.chipEmpty, styles.left(xPct(emptyDay)), styles.top(yPct(0)))}>
              Runs out {dayLabel(emptyDay)}
            </span>
          )}
        </div>
        <figcaption {...stylex.props(styles.axis)}>
          <span>Today</span>
          {reloadDay > 0 && <span {...stylex.props(styles.axisMid, styles.left(xPct(reloadDay)))}>{dayLabel(reloadDay)}</span>}
          <span>{dayLabel(DAYS - 1)}</span>
        </figcaption>
      </figure>

      {/* The two rules as sentences, their figures underlined in the style of their level. */}
      {(autoTopUp || lowBalanceAlert) && (
        <div {...stylex.props(styles.keys)}>
          {autoTopUp && (
            <div {...stylex.props(styles.key)}>
              <svg viewBox="0 0 28 20" aria-hidden {...stylex.props(styles.glyph)}>
                <line x1="1" y1="13" x2="27" y2="13" stroke="#A673EE" strokeWidth="2" strokeDasharray="0.1 4" strokeLinecap="round" />
                <rect x="11" y="2" width="5" height="15" rx="2.5" fill={`url(#${jumpId})`} />
                <defs>
                  <linearGradient id={jumpId} x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0" stopColor="#FFD0E8" />
                    <stop offset="0.5" stopColor="#F48ACB" />
                    <stop offset="1" stopColor="#B98AF7" />
                  </linearGradient>
                </defs>
              </svg>
              <p title={autoTopUp.method ? `From ${autoTopUp.method}` : undefined} {...stylex.props(styles.rule, !autoReload && styles.ruleOff)}>
                {autoReload ? (
                  <>
                    Below <span {...stylex.props(styles.fig, styles.figReload)}>{whole(autoTopUp.threshold)}</span>, add{" "}
                    <span {...stylex.props(styles.fig, styles.figReload)}>{whole(autoTopUp.amount)}</span>
                  </>
                ) : (
                  "Auto reload is off"
                )}
              </p>
              <button type="button" role="switch" aria-checked={autoReload} aria-label="Auto reload" onClick={flip} {...stylex.props(styles.mini, autoReload && styles.miniOn, styles.focus)}>
                <span {...stylex.props(styles.miniKnob, autoReload && styles.miniKnobOn)} />
              </button>
            </div>
          )}
          {lowBalanceAlert && (
            <button
              type="button"
              onClick={onEditAlert}
              aria-label={`Low balance alert: below ${whole(lowBalanceAlert.threshold)}, email ${lowBalanceAlert.sendTo}. Edit`}
              {...stylex.props(styles.key, styles.keyBtnRow, styles.focus)}
            >
              <svg viewBox="0 0 28 20" aria-hidden {...stylex.props(styles.glyph)}>
                <line x1="1" y1="13" x2="27" y2="13" stroke="#8C8B84" strokeWidth="1.5" strokeDasharray="4 3" />
                <rect x="8.5" y="2.5" width="11" height="8" rx="2" fill="#FFFFFF" stroke="#8C8B84" strokeWidth="1.25" />
                <path d="M9.5 4l4.5 3.4L18.5 4" fill="none" stroke="#8C8B84" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span title={`To ${lowBalanceAlert.sendTo}`} {...stylex.props(styles.rule)}>
                Below <span {...stylex.props(styles.fig, styles.figAlert)}>{whole(lowBalanceAlert.threshold)}</span>, send an email
              </span>
              <span aria-hidden {...stylex.props(styles.editHint)}>
                Edit
              </span>
            </button>
          )}
        </div>
      )}
      {/* On desktop the note stays out of the card, to keep it above the fold. */}
      {note && <p {...stylex.props(styles.note)}>{note}</p>}
    </section>
  )
}

const styles = stylex.create({
  // Only a white wash coming in from the top right; the rest of the card is clear. On the phone, no frame at all.
  card: {
    position: "relative",
    minWidth: 0,
    height: "100%",
    display: "flex",
    flexDirection: "column",
    gap: { default: 12, [PHONE]: 14 },
    paddingBlock: 18,
    paddingInline: { default: 20, [PHONE]: 0 },
    borderRadius: 22,
    backgroundColor: "transparent",
    backgroundImage: {
      default: "linear-gradient(225deg, rgba(255, 255, 255, 0.8) 0%, rgba(255, 255, 255, 0.32) 25%, rgba(255, 255, 255, 0) 55%)",
      [PHONE]: "none",
    },
    backdropFilter: "none",
    WebkitBackdropFilter: "none",
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minHeight: 38 },
  titles: { display: "grid", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.005em", color: "#0E0E0C" },
  sub: { margin: 0, fontSize: 13, color: "#6B6A64", lineHeight: 1.4 },
  action: { flexShrink: 0, display: "flex", alignItems: "center", gap: 6 },
  // The round ghost button: 40 px on desktop, 44 on the phone.
  round: {
    flexShrink: 0,
    width: { default: 40, [PHONE]: 44 },
    height: { default: 40, [PHONE]: 44 },
    display: "inline-grid",
    placeItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    backgroundColor: { default: "transparent", ":hover": "#F0EFEA" },
    color: "#0E0E0C",
    font: "inherit",
    cursor: "pointer",
    transitionProperty: "background-color, transform",
    transitionDuration: "160ms",
    transform: { default: null, ":active": "scale(0.97)" },
    touchAction: "manipulation",
  },
  // Keyboard focus: Tieline's orchid ring.
  focus: {
    outlineWidth: { default: null, ":focus-visible": 2 },
    outlineStyle: { default: null, ":focus-visible": "solid" },
    outlineColor: { default: null, ":focus-visible": "#A673EE" },
    outlineOffset: { default: null, ":focus-visible": 2 },
  },
  hero: { display: "grid", gap: 8 },
  balance: { margin: 0, display: "flex", alignItems: "baseline", gap: 6, lineHeight: 1 },
  sign: { fontSize: { default: 24, [PHONE]: 30 }, fontWeight: 300, color: "#6B6A64" },
  dots: {
    fontFamily: '"Doto", ui-monospace, Menlo, monospace',
    fontWeight: 900,
    fontSize: { default: 46, [PHONE]: 58 },
    letterSpacing: "-0.02em",
    color: "#0E0E0C",
    fontVariantNumeric: "tabular-nums",
  },
  runwayLine: { margin: 0, display: "flex", alignItems: "baseline", gap: 8, fontSize: 14, flexWrap: "wrap" },
  runwayDays: { fontFamily: '"Doto", ui-monospace, Menlo, monospace', fontWeight: 900, fontSize: 22, lineHeight: 1 },
  muted: { color: "#6B6A64" },
  // The chart takes whatever height the row gives the card, so there's no empty band at the bottom.
  chart: { margin: 0, display: "grid", gridTemplateRows: "1fr auto", gap: 8, flexGrow: { default: 1, [PHONE]: 0 }, minHeight: 0 },
  plot: { position: "relative", minHeight: { default: 140, [PHONE]: 170 }, marginTop: 22 },
  svg: { position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" },
  top: (pct: number) => ({ top: `${pct}%` }),
  left: (pct: number) => ({ left: `${pct}%` }),
  tall: (pct: number) => ({ height: `${pct}%` }),
  level: { position: "absolute", insetInline: 0, height: 0, borderTopWidth: 1, pointerEvents: "none" },
  levelAlert: { borderTopStyle: "dashed", borderTopColor: "#8C8B84" },
  levelReload: { borderTopStyle: "dotted", borderTopWidth: 2, borderTopColor: "#A673EE" },
  keys: {
    display: "grid",
    gap: 4,
    marginTop: 4,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "rgba(58, 58, 53, 0.07)",
  },
  key: {
    display: "grid",
    gridTemplateColumns: "28px minmax(0, 1fr) auto",
    alignItems: "center",
    columnGap: 10,
    minHeight: { default: 30, [PHONE]: 44 },
    paddingBlock: 1,
    paddingInline: 0,
    borderWidth: 0,
    borderStyle: "none",
    backgroundColor: "transparent",
    textAlign: "left",
    color: "#0E0E0C",
    width: "100%",
  },
  keyBtnRow: { font: "inherit", cursor: "pointer", touchAction: "manipulation" },
  glyph: { width: 28, height: 20, overflow: "visible" },
  // A rule read as a sentence; its figures carry the line style of their level.
  rule: {
    margin: 0,
    fontSize: 13,
    lineHeight: 1.42,
    color: "#3A3A35",
    minWidth: 0,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  ruleOff: { color: "#6B6A64" },
  fig: {
    fontFamily: '"Doto", ui-monospace, Menlo, monospace',
    fontWeight: 900,
    fontSize: 14,
    color: "#0E0E0C",
    textDecorationLine: "underline",
    textDecorationThickness: 2,
    textUnderlineOffset: 4,
  },
  figReload: { textDecorationStyle: "dotted", textDecorationColor: "#A673EE" },
  figAlert: { textDecorationStyle: "dashed", textDecorationColor: "#8C8B84" },
  editHint: {
    fontSize: 12,
    color: "#6B6A64",
    paddingInline: 10,
    height: 26,
    display: "inline-flex",
    alignItems: "center",
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "#F0EFEA" },
  },
  // The small switch: a gray track that turns orchid, the knob sliding 14 px.
  mini: {
    position: "relative",
    width: 36,
    height: 22,
    flexShrink: 0,
    borderWidth: 0,
    borderStyle: "none",
    borderRadius: 999,
    backgroundColor: "#C9C8C0",
    font: "inherit",
    color: "inherit",
    cursor: "pointer",
    transitionProperty: "background-color",
    transitionDuration: "160ms",
    touchAction: "manipulation",
  },
  miniOn: { backgroundColor: "#A673EE" },
  miniKnob: {
    position: "absolute",
    top: 3,
    left: 3,
    width: 16,
    height: 16,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    transitionProperty: "transform",
    transitionDuration: "160ms",
  },
  miniKnobOn: { transform: "translateX(14px)" },
  dot: { position: "absolute", zIndex: 1, width: 12, height: 12, marginTop: -6, marginLeft: -6, borderRadius: 999, pointerEvents: "none" },
  // Halos on the dots are light outlines, never a dark ring.
  dotToday: {
    width: 10,
    height: 10,
    marginTop: -5,
    backgroundColor: "#8C8B84",
    outlineWidth: 3,
    outlineStyle: "solid",
    outlineColor: "rgba(255, 255, 255, 0.95)",
    marginLeft: 0,
  },
  dotEnd: {
    width: 8,
    height: 8,
    marginTop: -4,
    marginLeft: -8,
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderStyle: "solid",
    borderColor: "#A3A29B",
    boxSizing: "border-box",
  },
  dotDip: {
    width: 8,
    height: 8,
    marginTop: -4,
    marginLeft: -4,
    backgroundColor: "#B98AF7",
    outlineWidth: 2,
    outlineStyle: "solid",
    outlineColor: "rgba(255, 255, 255, 0.95)",
  },
  jump: {
    position: "absolute",
    zIndex: 1,
    width: 6,
    marginLeft: -3,
    borderRadius: 999,
    backgroundImage: "linear-gradient(180deg, #FFD0E8 0%, #F48ACB 50%, #B98AF7 100%)",
    pointerEvents: "none",
  },
  chip: {
    position: "absolute",
    zIndex: 2,
    transform: "translate(-50%, calc(-100% - 6px))",
    paddingBlock: 3,
    paddingInline: 8,
    borderRadius: 999,
    backgroundImage: "linear-gradient(115deg, #FFD0E8 0%, #F48ACB 100%)",
    fontSize: 11,
    fontWeight: 500,
    color: "#0E0E0C",
    whiteSpace: "nowrap",
    pointerEvents: "none",
  },
  chipEmpty: { backgroundImage: "none", backgroundColor: "rgba(255, 255, 255, 0.92)", color: "#0E0E0C" },
  axis: { position: "relative", display: "flex", justifyContent: "space-between", gap: 8, fontSize: 12, color: "#6B6A64" },
  axisMid: { position: "absolute", transform: "translateX(-50%)", color: "#0E0E0C" },
  note: { margin: 0, display: { default: "none", [PHONE]: "block" }, fontSize: 12, color: "#6B6A64", lineHeight: 1.45 },
})
