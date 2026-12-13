import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDownRight01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

import type { KpiProps } from "../_contract"

/**
 * A labelled figure on a white tile: caption on top, a firm number with its unit, then the change and
 * what it is measured against. Change is shown by arrow and weight, never by green or red: bad news is
 * set in medium ink, good news in regular ink.
 */
export function Kpi({ label, value, unit, delta, upIsGood = true, comparison }: KpiProps) {
  const flat = Math.abs(delta) < 0.05
  const up = delta > 0
  const good = flat ? null : up === upIsGood
  const text = flat ? "0%" : `${up ? "+" : "−"}${Math.abs(delta).toFixed(1)}%`
  return (
    <section {...stylex.props(s.tile)}>
      <div {...stylex.props(s.top)}>
        <h2 {...stylex.props(s.label)}>{label}</h2>
      </div>
      <p {...stylex.props(s.value)}>
        {value}
        {unit ? <span {...stylex.props(s.unit)}>{unit}</span> : null}
      </p>
      <p {...stylex.props(s.note)}>
        <span {...stylex.props(s.delta, good === false && s.deltaBad, flat && s.deltaFlat)}>
          {!flat ? <HugeiconsIcon icon={up ? ArrowUpRight01Icon : ArrowDownRight01Icon} size={12} strokeWidth={1.6} color="currentColor" aria-hidden /> : null}
          <span aria-hidden>{text}</span>
          <span {...stylex.props(s.sr)}>
            {flat ? "No change" : `${up ? "Up" : "Down"} ${Math.abs(delta).toFixed(1)} percent, ${good ? "better" : "worse"}`}
          </span>
        </span>
        <span {...stylex.props(s.comparison)}>{comparison}</span>
      </p>
    </section>
  )
}

const s = stylex.create({
  tile: {
    display: "flex",
    flexDirection: "column",
    gap: 6,
    width: "100%",
    boxSizing: "border-box",
    minWidth: 0,
    paddingBlock: 14,
    paddingInline: 16,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(42,51,66,0.075)",
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    color: "#2A3342",
    fontFamily: "inherit",
  },
  top: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minWidth: 0 },
  label: { margin: 0, fontSize: 12.5, fontWeight: 500, color: "#5E6673", lineHeight: 1.3, minWidth: 0 },
  value: {
    margin: 0,
    marginTop: 4,
    display: "inline-flex",
    alignItems: "baseline",
    gap: 4,
    fontSize: { default: 28, "@media (max-width: 767px)": 24 },
    fontWeight: 500,
    letterSpacing: "-0.025em",
    lineHeight: 1.1,
    fontVariantNumeric: "tabular-nums",
    color: "#2A3342",
  },
  unit: { fontSize: 13, fontWeight: 400, color: "#6E7480", letterSpacing: 0 },
  note: { margin: 0, display: "flex", flexWrap: "wrap", alignItems: "center", columnGap: 8, rowGap: 2, fontSize: 12, lineHeight: 1.4 },
  delta: { display: "inline-flex", alignItems: "center", gap: 3, fontWeight: 400, color: "#2A3342", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  deltaBad: { fontWeight: 600 },
  deltaFlat: { color: "#5E6673" },
  comparison: { color: "#6E7480", minWidth: 0 },
  sr: { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" },
})
