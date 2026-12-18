"use client"

import { useState, type KeyboardEvent } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowExpandDiagonal01Icon, ArrowLeftRightIcon } from "@hugeicons/core-free-icons"

import type { CoverageWeeksProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

const int = new Intl.NumberFormat("en-US")

/**
 * Dialplan's renewals card: a pure white card holding a gray well split into week columns. Each week
 * stands its funds as a peach block topped by a dashed rose line, the renewals as a rose → tangerine
 * bar inside it, and any cost past the funds hatched above the line. The picked week lifts to white
 * and carries round ↔ handles on its sides; arrow keys move it. Below: a key, the week's facts, a
 * coverage slider in the funds tints with its light percentage, and a footer with the rule and actions.
 */
export function CoverageWeeks({ title, subtitle, weeks, currency = "$", initialWeek, onWeekChange, note, onOpen, onAddFunds, labels = {} }: CoverageWeeksProps) {
  const money = (n: number) => `${currency}${int.format(Math.round(n))}`
  const firstShort = weeks.findIndex((w) => w.cost > w.funds)
  const [week, setWeekState] = useState(initialWeek ?? (firstShort >= 0 ? firstShort : 0))
  const [mode, setMode] = useState<"cost" | "count">("cost")
  const setWeek = (i: number) => {
    setWeekState(i)
    onWeekChange?.(i)
  }
  if (weeks.length === 0) return null
  const L = {
    count: labels.count ?? "Numbers",
    extra: labels.extra ?? "Channels",
    extraShort: labels.extraShort ?? "ch",
    cost: labels.cost ?? "Renewal cost",
    funds: labels.funds ?? "Funds before",
    covered: labels.covered ?? "covered",
    short: labels.short ?? "short",
    legendCost: labels.legendCost ?? "Renewals",
    legendFunds: labels.legendFunds ?? "Funds left at the start of the week",
    legendShort: labels.legendShort ?? "Not covered",
  }
  const max = Math.max(...weeks.flatMap((b) => [b.cost, b.funds]), 1)
  const maxCount = Math.max(...weeks.map((b) => b.count + (b.extra ?? 0)), 1)
  const b = weeks[Math.min(week, weeks.length - 1)]
  const short = b.cost - b.funds
  const cov = b.cost > 0 ? Math.min(100, (b.funds / b.cost) * 100) : 100

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault()
      setWeek(Math.min(weeks.length - 1, week + 1))
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault()
      setWeek(Math.max(0, week - 1))
    }
  }

  return (
    <section aria-label={title} {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          <p {...stylex.props(s.subtitle)}>{subtitle}</p>
        </div>
        <div {...stylex.props(s.actions)}>
          <div role="radiogroup" aria-label="Show" {...stylex.props(s.pills)}>
            {(["cost", "count"] as const).map((m) => (
              <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => setMode(m)} {...stylex.props(s.pill, mode === m && s.pillOn)}>
                {m === "cost" ? "Cost" : "Count"}
              </button>
            ))}
          </div>
          {onOpen && (
            <button type="button" aria-label={`Open ${b.label}`} title={`Open ${b.label}`} onClick={() => onOpen(week)} {...stylex.props(s.round)}>
              <HugeiconsIcon icon={ArrowExpandDiagonal01Icon} size={18} strokeWidth={1.5} aria-hidden />
            </button>
          )}
        </div>
      </header>

      <div role="radiogroup" aria-label="Week" onKeyDown={onKey} {...stylex.props(s.track)} style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}>
        {weeks.map((x, i) => {
          const on = i === week
          const funds = (x.funds / max) * 100
          const cost = (x.cost / max) * 100
          const covered = Math.min(cost, funds)
          const over = Math.max(0, cost - funds)
          const count = ((x.count + (x.extra ?? 0)) / maxCount) * 100
          const isShort = x.cost > x.funds
          return (
            <button
              key={x.id}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              aria-label={`${x.label}: ${int.format(x.count)} ${L.count.toLowerCase()}${x.extra ? `, ${int.format(x.extra)} ${L.extra.toLowerCase()}` : ""}, ${money(x.cost)}; ${L.funds.toLowerCase()} ${money(x.funds)}${isShort ? `, ${L.short} ${money(x.cost - x.funds)}` : ""}`}
              onClick={() => setWeek(i)}
              {...stylex.props(s.week, on && s.weekOn)}
            >
              <span {...stylex.props(s.weekLabel)}>{x.label}</span>
              <span {...stylex.props(s.weekFig)}>
                {mode === "cost" ? money(x.cost) : int.format(x.count)}
                <span {...stylex.props(s.weekUnit)}>
                  {mode === "cost" ? (isShort ? L.short : L.covered) : x.extra ? `+${x.extra} ${L.extraShort}` : L.count.toLowerCase()}
                </span>
              </span>
              <span aria-hidden {...stylex.props(s.bay)}>
                {mode === "cost" ? (
                  <>
                    <span {...stylex.props(s.funds)} style={{ height: `${funds}%` }} />
                    <span {...stylex.props(s.cost)} style={{ height: `${covered}%` }} />
                    {over > 0 && <span {...stylex.props(s.over)} style={{ bottom: `${funds}%`, height: `${over}%` }} />}
                    <span {...stylex.props(s.fundsLine)} style={{ bottom: `${funds}%` }} />
                  </>
                ) : (
                  <span {...stylex.props(s.cost)} style={{ height: `${count}%` }} />
                )}
              </span>
              {on && (
                <>
                  <span aria-hidden {...stylex.props(s.handle, s.handleL)}>
                    <HugeiconsIcon icon={ArrowLeftRightIcon} size={14} strokeWidth={1.5} />
                  </span>
                  <span aria-hidden {...stylex.props(s.handle, s.handleR)}>
                    <HugeiconsIcon icon={ArrowLeftRightIcon} size={14} strokeWidth={1.5} />
                  </span>
                </>
              )}
            </button>
          )
        })}
      </div>

      <div {...stylex.props(s.legend)}>
        <span {...stylex.props(s.key)}>
          <i {...stylex.props(s.swatch, s.swCost)} /> {L.legendCost}
        </span>
        <span {...stylex.props(s.key)}>
          <i {...stylex.props(s.swatch, s.swFunds)} /> {L.legendFunds}
        </span>
        <span {...stylex.props(s.key)}>
          <i {...stylex.props(s.swatch, s.swOver)} /> {L.legendShort}
        </span>
      </div>

      <div {...stylex.props(s.spec)}>
        <dl {...stylex.props(s.facts)}>
          <div {...stylex.props(s.fact)}>
            <dt {...stylex.props(s.factLabel)}>{L.count}</dt>
            <dd {...stylex.props(s.factValue)}>{int.format(b.count)}</dd>
          </div>
          {b.extra !== undefined && (
            <div {...stylex.props(s.fact)}>
              <dt {...stylex.props(s.factLabel)}>{L.extra}</dt>
              <dd {...stylex.props(s.factValue)}>{int.format(b.extra)}</dd>
            </div>
          )}
          <div {...stylex.props(s.fact)}>
            <dt {...stylex.props(s.factLabel)}>{L.cost}</dt>
            <dd {...stylex.props(s.factValue)}>{money(b.cost)}</dd>
          </div>
          <div {...stylex.props(s.fact)}>
            <dt {...stylex.props(s.factLabel)}>{L.funds}</dt>
            <dd {...stylex.props(s.factValue)}>{money(b.funds)}</dd>
          </div>
        </dl>
        <div {...stylex.props(s.cover)}>
          <div {...stylex.props(s.coverGauge)}>
            <span role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(cov)} aria-label={`${b.label} ${L.covered} by funds`} {...stylex.props(s.hWrap)}>
              <span {...stylex.props(s.hTrack)}>
                <span {...stylex.props(s.hFill)} style={{ width: `${cov}%` }} />
                <span {...stylex.props(s.knob)} style={{ left: `${cov}%` }} />
              </span>
              <span aria-hidden {...stylex.props(s.ticks)}>
                <span>0%</span>
                <span>100%</span>
              </span>
            </span>
          </div>
          <span {...stylex.props(s.figWrap)}>
            <span {...stylex.props(s.fig)}>
              {Math.round(cov)}
              <sup {...stylex.props(s.unit)}>%</sup>
            </span>
            <span {...stylex.props(s.caption)}>{L.covered}</span>
          </span>
        </div>
      </div>

      {(note || (short > 0 && onAddFunds) || onOpen) && (
        <div {...stylex.props(s.foot)}>
          {note && <p {...stylex.props(s.rule)}>{note}</p>}
          <div {...stylex.props(s.footActions)}>
            {short > 0 && onAddFunds && (
              <button type="button" onClick={() => onAddFunds(short)} {...stylex.props(s.text)}>
                Add {money(short)}
              </button>
            )}
            {onOpen && (
              <button type="button" onClick={() => onOpen(week)} {...stylex.props(s.quiet)}>
                What renews {b.label}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

const DATA_UP = "linear-gradient(0deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)"

const s = stylex.create({
  card: {
    position: "relative",
    boxSizing: "border-box",
    minWidth: 0,
    padding: { default: 20, [PHONE]: 16 },
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    display: "flex",
    flexDirection: "column",
    gap: { default: 16, [PHONE]: 14 },
    color: "#232322",
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minWidth: 0 },
  titles: { display: "grid", gap: 3, minWidth: 0 },
  title: { margin: 0, fontSize: { default: 16, [PHONE]: 18 }, fontWeight: { default: 400, [PHONE]: 500 }, lineHeight: 1.25, letterSpacing: "-0.005em" },
  subtitle: { margin: 0, fontSize: { default: 12, [PHONE]: 13 }, color: "#6B6B68", lineHeight: 1.4 },
  actions: { display: "flex", alignItems: "center", gap: 8, flexShrink: 0 },

  pills: { display: "flex", gap: 2, flexWrap: "nowrap", minWidth: 0, padding: 3, borderRadius: 999, backgroundColor: "#ECECEB" },
  pill: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    whiteSpace: "nowrap",
    height: { default: 28, [PHONE]: 40 },
    paddingInline: { default: 12, [PHONE]: 14 },
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,0.82)" },
    color: "#6B6B68",
    fontFamily: "inherit",
    fontSize: { default: 13, [PHONE]: 14 },
    transitionProperty: "background-color, color, transform",
    transitionDuration: "140ms",
    transform: { default: null, ":active": "scale(0.97)" },
  },
  pillOn: { backgroundColor: { default: "#FFFFFF", ":hover": "#FFFFFF" }, color: "#232322", fontWeight: 500 },
  round: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: { default: "inline-grid", [PHONE]: "none" },
    placeItems: "center",
    flexShrink: 0,
    width: 36,
    height: 36,
    borderRadius: 999,
    backgroundColor: { default: "#F4F4F3", ":hover": "#ECECEB" },
    color: "#232322",
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
    transform: { default: null, ":active": "scale(0.97)" },
  },

  track: {
    display: "grid",
    gap: 0,
    height: { default: 248, [PHONE]: 210 },
    padding: { default: 6, [PHONE]: 4 },
    borderRadius: 14,
    backgroundColor: "#F4F4F3",
  },
  week: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: 4,
    minWidth: 0,
    paddingTop: { default: 12, [PHONE]: 10 },
    paddingInline: { default: 12, [PHONE]: 7 },
    paddingBottom: 10,
    borderRadius: 10,
    backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,0.5)" },
    color: "#232322",
    fontFamily: "inherit",
    textAlign: "left",
    outlineOffset: 2,
    transitionProperty: "background-color",
    transitionDuration: "220ms",
  },
  weekOn: { backgroundColor: { default: "#FFFFFF", ":hover": "#FFFFFF" } },
  weekLabel: { fontSize: { default: 12, [PHONE]: 11 }, color: "#6B6B68", whiteSpace: "nowrap" },
  weekFig: {
    display: "grid",
    fontSize: { default: 22, [PHONE]: 16 },
    fontWeight: 300,
    letterSpacing: "-0.025em",
    lineHeight: 1.05,
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },
  weekUnit: { fontSize: 11, fontWeight: 400, letterSpacing: 0, color: "#6B6B68", marginTop: 2 },
  bay: { position: "relative", flex: "1 1 auto", marginTop: 8, minHeight: 0 },
  funds: { position: "absolute", left: 0, right: 0, bottom: 0, borderRadius: 8, backgroundColor: "#FBDDD0" },
  cost: { position: "absolute", left: { default: 8, [PHONE]: 4 }, right: { default: 8, [PHONE]: 4 }, bottom: 0, borderRadius: 6, backgroundImage: DATA_UP },
  over: {
    position: "absolute",
    left: { default: 8, [PHONE]: 4 },
    right: { default: 8, [PHONE]: 4 },
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    backgroundImage: "repeating-linear-gradient(135deg, rgba(35,35,34,0.16) 0 1.5px, transparent 1.5px 7px)",
    backgroundColor: "rgba(35,35,34,0.04)",
  },
  fundsLine: { position: "absolute", left: 0, right: 0, height: 0, borderTopWidth: 2, borderTopStyle: "dashed", borderTopColor: "#E0438F" },
  handle: {
    position: "absolute",
    top: "52%",
    zIndex: 2,
    display: "grid",
    placeItems: "center",
    boxSizing: "border-box",
    width: { default: 28, [PHONE]: 24 },
    height: { default: 28, [PHONE]: 24 },
    marginTop: { default: -14, [PHONE]: -12 },
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    color: "#232322",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(0,0,0,0.07)",
  },
  handleL: { left: { default: -14, [PHONE]: -12 } },
  handleR: { right: { default: -14, [PHONE]: -12 } },

  legend: { display: "flex", flexWrap: "wrap", gap: { default: 16, [PHONE]: 10 }, rowGap: { default: 16, [PHONE]: 6 }, fontSize: 12, color: "#6B6B68", marginTop: -4 },
  key: { display: "inline-flex", alignItems: "center", gap: 6 },
  swatch: { display: "inline-block", width: 12, height: 8, borderRadius: 3 },
  swCost: { backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)" },
  swFunds: { backgroundColor: "#FBDDD0", borderTopWidth: 2, borderTopStyle: "dashed", borderTopColor: "#E0438F", boxSizing: "border-box" },
  swOver: { backgroundImage: "repeating-linear-gradient(135deg, rgba(35,35,34,0.16) 0 1.5px, transparent 1.5px 7px)", backgroundColor: "rgba(35,35,34,0.04)" },

  spec: {
    display: "grid",
    gridTemplateColumns: { default: "minmax(0, 1fr) 300px", [PHONE]: "minmax(0, 1fr)" },
    gap: { default: 24, [PHONE]: 16 },
    alignItems: "end",
  },
  facts: {
    margin: 0,
    display: "grid",
    gridTemplateColumns: { default: "repeat(4, minmax(0, auto))", [PHONE]: "repeat(2, minmax(0, 1fr))" },
    gap: { default: 28, [PHONE]: 14 },
    justifyContent: "start",
  },
  fact: { display: "grid", gap: 4, minWidth: 0 },
  factLabel: { fontSize: 12, color: "#6B6B68", whiteSpace: "nowrap" },
  factValue: { margin: 0, fontSize: 15, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  cover: { display: "flex", alignItems: "flex-end", gap: 16 },
  coverGauge: { flex: "1 1 auto", paddingBottom: 4 },
  hWrap: { display: "grid", gap: 6, minWidth: 0, width: "100%" },
  hTrack: { position: "relative", display: "block", height: 6, borderRadius: 999, backgroundColor: "#FDECE6" },
  hFill: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    borderRadius: 999,
    backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)",
    backgroundSize: "100% 100%",
  },
  knob: {
    position: "absolute",
    top: "50%",
    width: 20,
    height: 20,
    marginLeft: -10,
    marginTop: -10,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(0,0,0,0.12)",
    boxSizing: "border-box",
  },
  ticks: { display: "flex", justifyContent: "space-between", fontSize: 10, color: "#6B6B68", fontVariantNumeric: "tabular-nums" },
  figWrap: { display: "inline-grid", gap: 2, minWidth: 0 },
  fig: { fontWeight: 300, fontSize: 40, lineHeight: 1, letterSpacing: "-0.035em", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", color: "#232322" },
  unit: { fontSize: 11, fontWeight: 400, verticalAlign: "top", position: "relative", top: "0.15em", marginLeft: 3, letterSpacing: 0, color: "#6B6B68" },
  caption: { fontSize: 12, color: "#6B6B68", lineHeight: 1.3 },

  foot: {
    display: "flex",
    flexDirection: { default: "row", [PHONE]: "column" },
    alignItems: { default: "center", [PHONE]: "stretch" },
    justifyContent: "space-between",
    gap: { default: 16, [PHONE]: 10 },
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "rgba(0,0,0,0.045)",
  },
  rule: { margin: 0, fontSize: 12, color: "#6B6B68", lineHeight: 1.45, maxWidth: "62ch" },
  footActions: { display: "flex", alignItems: "center", gap: 14, flexShrink: 0, justifyContent: { default: "flex-start", [PHONE]: "space-between" } },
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
  },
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
    transform: { default: null, ":active": "scale(0.97)" },
  },
})
