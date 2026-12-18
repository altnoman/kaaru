"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { CreditCardIcon, Invoice03Icon } from "@hugeicons/core-free-icons"
import { useId, useState } from "react"
import type { RunwayProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Dialplan's funds card: the funds available (balance plus credit) lead as a big light figure with a
 * small currency sign, the runway in days beside it, then a sunset bar on a peach track for how much of
 * what falls due they cover. Balance, credit, pending and what falls due sit under it as hairline rows,
 * and the auto top-up rule closes it with a sunset switch.
 */
export function Runway({
  title,
  subtitle,
  currency,
  balance,
  burnPerDay,
  burnWindow,
  runwayDays,
  autoTopUp,
  note,
  action,
  onAction,
  onAutoTopUpChange,
  credit,
  pending,
  due,
}: RunwayProps) {
  const hid = useId()
  const money = new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 0 })
  const f = (v: number) => money.format(v)
  const [auto, setAuto] = useState(autoTopUp?.enabled ?? false)
  const avail = balance + (credit ?? 0)
  const parts = money.formatToParts(avail)
  const lead = parts[0]?.type === "currency" ? parts[0].value : undefined
  const figure = parts
    .filter((p, i) => !(i === 0 && lead) && !(i === 1 && lead && p.type === "literal"))
    .map((p) => p.value)
    .join("")
  const days = runwayDays ?? Math.round(balance / Math.max(1, burnPerDay))
  const cover = due ? Math.min(100, (avail / Math.max(1, due.amount)) * 100) : 0

  return (
    <section aria-labelledby={`${hid}-h`} {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 id={`${hid}-h`} {...stylex.props(s.title)}>
            {title}
          </h2>
          <p {...stylex.props(s.subtitle)}>{subtitle}</p>
        </div>
        {action && (
          <button type="button" aria-label={action} title={action} onClick={onAction} {...stylex.props(s.round)}>
            <HugeiconsIcon icon={Invoice03Icon} size={18} strokeWidth={1.6} aria-hidden />
          </button>
        )}
      </header>

      <div {...stylex.props(s.lead)}>
        <span {...stylex.props(s.wrap)}>
          <span {...stylex.props(s.fig, s.lg)}>
            {lead && <span {...stylex.props(s.prefix)}>{lead}</span>}
            {figure}
          </span>
          <span {...stylex.props(s.caption)}>Available funds</span>
        </span>
        <div {...stylex.props(s.runway)} title={burnWindow ? `Average daily spend, ${burnWindow}` : undefined}>
          <span {...stylex.props(s.fig, s.sm)}>
            {days}
            <sup {...stylex.props(s.unit)}>days</sup>
          </span>
          <span {...stylex.props(s.runwayCap)}>runway at {f(burnPerDay)} a day</span>
        </div>
      </div>

      {due && (
        <div {...stylex.props(s.cover)}>
          <span
            role="meter"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(cover)}
            aria-label={`Available funds cover ${Math.round(cover)}% of ${due.label.toLowerCase()}`}
            {...stylex.props(s.coverTrack)}
          >
            <span {...stylex.props(s.coverFill, s.width(cover))} />
          </span>
          <span {...stylex.props(s.coverCap)}>
            Covers {Math.round(cover)}% of {due.label.toLowerCase()}
            {avail < due.amount && <> · {f(due.amount - avail)} to go</>}
          </span>
        </div>
      )}

      <dl {...stylex.props(s.rows)}>
        <div {...stylex.props(s.row)}>
          <dt {...stylex.props(s.label)}>Balance</dt>
          <dd {...stylex.props(s.value)}>{f(balance)}</dd>
        </div>
        {credit !== undefined && (
          <div {...stylex.props(s.row)}>
            <dt {...stylex.props(s.label)}>Credit</dt>
            <dd {...stylex.props(s.value)}>{f(credit)}</dd>
          </div>
        )}
        {pending && (
          <div {...stylex.props(s.row)}>
            <dt {...stylex.props(s.label)}>
              <button type="button" onClick={onAction} {...stylex.props(s.link)}>
                Pending
                <span {...stylex.props(s.linkSub)}>{pending.detail}</span>
              </button>
            </dt>
            <dd {...stylex.props(s.value)}>{f(pending.amount)}</dd>
          </div>
        )}
        {due && (
          <div {...stylex.props(s.row)}>
            <dt {...stylex.props(s.label)}>{due.label}</dt>
            <dd {...stylex.props(s.value)}>{f(due.amount)}</dd>
          </div>
        )}
      </dl>

      {autoTopUp && (
        <div {...stylex.props(s.auto)}>
          <span {...stylex.props(s.autoIcon)}>
            <HugeiconsIcon icon={CreditCardIcon} size={18} strokeWidth={1.6} aria-hidden />
          </span>
          <span {...stylex.props(s.autoText)}>
            <span {...stylex.props(s.autoTitle)}>Auto top-up</span>
            <span {...stylex.props(s.autoSub)}>
              {auto
                ? `Add ${f(autoTopUp.amount)} below ${f(autoTopUp.threshold)}${autoTopUp.method ? `, ${autoTopUp.method}` : ""}`
                : "Off. Renewals draw on the balance alone"}
            </span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={auto}
            aria-label="Auto top-up"
            onClick={() => {
              setAuto(!auto)
              onAutoTopUpChange?.(!auto)
            }}
            {...stylex.props(s.switch, auto && s.switchOn)}
          >
            <span aria-hidden {...stylex.props(s.knob, auto && s.knobOn)} />
          </button>
        </div>
      )}
      {note && <p {...stylex.props(s.note)}>{note}</p>}
    </section>
  )
}

const s = stylex.create({
  width: (pct: number) => ({ width: `${pct}%` }),
  card: {
    position: "relative",
    boxSizing: "border-box",
    minWidth: 0,
    padding: { default: 20, [PHONE]: 16 },
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.62)",
    backdropFilter: "blur(24px) saturate(1.2)",
    WebkitBackdropFilter: "blur(24px) saturate(1.2)",
    display: "flex",
    flexDirection: "column",
    gap: { default: 16, [PHONE]: 14 },
    color: "#232322",
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minWidth: 0 },
  titles: { display: "grid", gap: 3, minWidth: 0 },
  title: { margin: 0, fontSize: { default: 16, [PHONE]: 18 }, fontWeight: { default: 400, [PHONE]: 500 }, lineHeight: 1.25, letterSpacing: "-0.005em" },
  subtitle: { margin: 0, fontSize: { default: 12, [PHONE]: 13 }, color: "#6B6B68", lineHeight: 1.4 },
  round: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-grid",
    placeItems: "center",
    flexShrink: 0,
    padding: 0,
    width: { default: 36, [PHONE]: 44 },
    height: { default: 36, [PHONE]: 44 },
    borderRadius: 999,
    backgroundColor: { default: "#FFFFFF", ":hover": "#F4F4F3" },
    color: "#232322",
    transform: { default: null, ":active": "scale(0.97)" },
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
  },
  lead: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 16, flexWrap: "wrap" },
  wrap: { display: "inline-grid", gap: 2, minWidth: 0 },
  fig: {
    fontWeight: 300,
    fontSize: 40,
    lineHeight: 1,
    letterSpacing: "-0.035em",
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
    color: "#232322",
  },
  sm: { fontSize: { default: 26, [PHONE]: 24 }, letterSpacing: "-0.025em" },
  lg: { fontSize: { default: 48, [PHONE]: 44 } },
  prefix: { fontSize: "0.5em", verticalAlign: "0.55em", marginRight: 2, letterSpacing: 0 },
  unit: { fontSize: 11, fontWeight: 400, verticalAlign: "top", position: "relative", top: "0.15em", marginLeft: 3, letterSpacing: 0, color: "#6B6B68" },
  caption: { fontSize: 12, color: "#6B6B68", lineHeight: 1.3 },
  runway: {
    display: "grid",
    gap: 4,
    justifyItems: { default: "end", [PHONE]: "start" },
    textAlign: { default: "right", [PHONE]: "left" },
    maxWidth: { default: 170, [PHONE]: "none" },
  },
  runwayCap: { fontSize: 12, color: "#6B6B68", lineHeight: 1.35 },
  cover: { display: "grid", gap: 8 },
  coverTrack: { position: "relative", display: "block", height: 10, borderRadius: 999, backgroundColor: "#FDECE6", overflow: "hidden" },
  coverFill: { position: "absolute", left: 0, top: 0, bottom: 0, borderRadius: 999, backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)" },
  coverCap: { fontSize: 12, color: "#6B6B68" },
  rows: { display: "grid", margin: 0 },
  row: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: { default: 36, [PHONE]: 44 },
    paddingBlock: 6,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "rgba(0,0,0,0.045)",
  },
  label: { fontSize: 13, color: "#6B6B68", minWidth: 0 },
  value: { margin: 0, fontSize: 14, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  link: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    cursor: "pointer",
    display: "grid",
    gap: 1,
    textAlign: "left",
    fontFamily: "inherit",
    fontSize: 13,
    color: "#6B6B68",
    minHeight: { default: 32, [PHONE]: 44 },
    alignContent: { default: null, [PHONE]: "center" },
    textDecorationLine: { default: "none", ":hover": "underline" },
  },
  linkSub: { fontSize: 11, color: "#6B6B68" },
  auto: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.82)",
    transitionProperty: "background-color",
    transitionDuration: "220ms",
  },
  autoIcon: { display: "grid", placeItems: "center", width: 36, height: 36, borderRadius: 10, backgroundColor: "#FDECE6", color: "#232322", flexShrink: 0 },
  autoText: { display: "grid", gap: 2, flex: "1 1 auto", minWidth: 0 },
  autoTitle: { fontSize: 14 },
  autoSub: { fontSize: 12, color: "#6B6B68", lineHeight: 1.35 },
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
  note: { margin: 0, fontSize: 12, color: "#6B6B68", lineHeight: 1.45 },
})
