"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Add01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { useId, useState } from "react"
import type { CapacityStripPart, CapacityStripProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

const int = new Intl.NumberFormat("en-US")

/** Part colors along the sunset; the idle part is the pale tint, since nothing runs on it. */
const SUN = [
  [0xe0, 0x43, 0x8f],
  [0xf2, 0x55, 0x6a],
  [0xf7, 0x71, 0x2b],
]
function tone(parts: CapacityStripPart[], i: number, idle?: string) {
  if (idle !== undefined && parts[i].label === idle) return "#FDE3D3"
  const lit = parts.filter((p) => p.label !== idle)
  const n = lit.length
  const f = n > 1 ? lit.indexOf(parts[i]) / (n - 1) : 0
  const k = f <= 0.5 ? 0 : 1
  const u = (f - k * 0.5) / 0.5
  return `rgb(${SUN[k].map((v, j) => Math.round(v + (SUN[k + 1][j] - v) * u)).join(",")})`
}

/** Splits `ticks` among the parts by largest remainder, so the strip always adds up. */
function allot(values: number[], ticks: number) {
  const sum = values.reduce((a, v) => a + v, 0) || 1
  const raw = values.map((v) => (v / sum) * ticks)
  const out = raw.map((r) => Math.max(1, Math.floor(r)))
  let left = ticks - out.reduce((a, v) => a + v, 0)
  const order = raw.map((r, i) => [r - Math.floor(r), i] as const).sort((a, b) => b[0] - a[0])
  for (let j = 0; left > 0 && order.length; j = (j + 1) % order.length, left--) out[order[j][1]]++
  return out
}

/**
 * Dialplan's channels card: a segmented switch between cuts, the total as a light figure, one strip
 * of ticks (ten units each) colored along the sunset by part, and a row per part on a white inset.
 * Hovering a row lights its ticks. What failed for lack of capacity sits right under them, then
 * the Assign and Add actions as gray pills.
 */
export function CapacityStrip({
  title,
  subtitle,
  views,
  viewsLabel = "Group",
  total: owned,
  perTick = 10,
  totalCaption,
  idleLabel,
  failures,
  onFailures,
  assignLabel,
  onAssign,
  addLabel,
  onAdd,
  note,
}: CapacityStripProps) {
  const hid = useId()
  const [view, setView] = useState(views[0]?.id)
  const [hot, setHot] = useState<string | null>(null)
  const parts = (views.find((v) => v.id === view) ?? views[0])?.parts ?? []
  const total = owned ?? parts.reduce((a, p) => a + p.value, 0)
  const ticks = allot(
    parts.map((p) => p.value),
    Math.max(parts.length, Math.round(total / Math.max(1, perTick))),
  )
  const idle = idleLabel !== undefined ? views[0]?.parts.find((p) => p.label === idleLabel) : undefined

  return (
    <section aria-labelledby={`${hid}-h`} {...stylex.props(s.card)}>
      <header {...stylex.props(s.titles)}>
        <h2 id={`${hid}-h`} {...stylex.props(s.title)}>
          {title}
        </h2>
        <p {...stylex.props(s.subtitle)}>{subtitle}</p>
      </header>

      {views.length > 1 && (
        <div role="radiogroup" aria-label={viewsLabel} {...stylex.props(s.pills)}>
          {views.map((v) => {
            const on = v.id === view
            return (
              <button key={v.id} type="button" role="radio" aria-checked={on} onClick={() => setView(v.id)} {...stylex.props(s.pill, on && s.pillOn)}>
                {v.label}
              </button>
            )
          })}
        </div>
      )}

      <div {...stylex.props(s.total)}>
        <span {...stylex.props(s.totalFig)}>{int.format(total)}</span>
        {totalCaption && <span {...stylex.props(s.totalCap)}>{totalCaption}</span>}
      </div>

      <div aria-hidden {...stylex.props(s.strip)}>
        {parts.flatMap((p, i) =>
          Array.from({ length: ticks[i] }, (_, j) => (
            <span
              key={`${p.label}-${j}`}
              {...stylex.props(s.tick, hot !== null && hot !== p.label && s.tickDim, s.tone(tone(parts, i, idleLabel)))}
            />
          )),
        )}
      </div>

      <ul {...stylex.props(s.rows)}>
        {parts.map((p, i) => (
          <li
            key={p.label}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHot(p.label)}
            onPointerLeave={(e) => e.pointerType === "mouse" && setHot(null)}
            {...stylex.props(s.row, hot === p.label && s.rowHot)}
          >
            <i aria-hidden {...stylex.props(s.sw, s.tone(tone(parts, i, idleLabel)))} />
            <span {...stylex.props(s.rowText)}>
              <span {...stylex.props(s.rowLabel)}>{p.label}</span>
              {p.note && <span {...stylex.props(s.rowNote)}>{p.note}</span>}
            </span>
            <span {...stylex.props(s.rowNum)}>
              <span {...stylex.props(s.rowFig)}>{int.format(p.value)}</span>
              <span {...stylex.props(s.rowPct)}>{Math.round((p.value / (total || 1)) * 100)}%</span>
            </span>
          </li>
        ))}
      </ul>

      {failures && (
        <button type="button" onClick={onFailures} {...stylex.props(s.failed)}>
          <span {...stylex.props(s.failedFig)}>{int.format(failures.value)}</span>
          <span {...stylex.props(s.failedText)}>{failures.label}</span>
          <HugeiconsIcon icon={ArrowRight01Icon} size={16} strokeWidth={1.6} aria-hidden />
        </button>
      )}
      {((assignLabel && idle && idle.value > 0) || addLabel) && (
        <div {...stylex.props(s.footActions)}>
          {assignLabel && idle && idle.value > 0 && (
            <button type="button" onClick={onAssign} {...stylex.props(s.quiet)}>
              {assignLabel} {int.format(idle.value)}
            </button>
          )}
          {addLabel && (
            <button type="button" onClick={onAdd} {...stylex.props(s.quiet)}>
              <HugeiconsIcon icon={Add01Icon} size={16} strokeWidth={1.6} aria-hidden />
              {addLabel}
            </button>
          )}
        </div>
      )}
      {note && <p {...stylex.props(s.note)}>{note}</p>}
    </section>
  )
}

const s = stylex.create({
  tone: (c: string) => ({ backgroundColor: c }),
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
  titles: { display: "grid", gap: 3, minWidth: 0 },
  title: { margin: 0, fontSize: { default: 16, [PHONE]: 18 }, fontWeight: { default: 400, [PHONE]: 500 }, lineHeight: 1.25, letterSpacing: "-0.005em" },
  subtitle: { margin: 0, fontSize: { default: 12, [PHONE]: 13 }, color: "#6B6B68", lineHeight: 1.4 },
  pills: { display: "flex", gap: 2, flexWrap: "nowrap", minWidth: 0, width: "100%", boxSizing: "border-box", padding: 3, borderRadius: 999, backgroundColor: "#ECECEB" },
  pill: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    whiteSpace: "nowrap",
    flex: "1 1 0",
    minWidth: 0,
    height: { default: 32, [PHONE]: 40 },
    paddingInline: 8,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,0.82)" },
    color: "#6B6B68",
    fontFamily: "inherit",
    fontSize: { default: 13, [PHONE]: 14 },
    transform: { default: null, ":active": "scale(0.97)" },
    transitionProperty: "background-color, color, transform",
    transitionDuration: "140ms",
  },
  pillOn: { backgroundColor: { default: "#FFFFFF", ":hover": "#FFFFFF" }, color: "#232322", fontWeight: 500 },
  total: { display: "flex", alignItems: "baseline", gap: 8, marginTop: 2 },
  totalFig: { fontSize: 30, fontWeight: 300, letterSpacing: "-0.03em", lineHeight: 1, fontVariantNumeric: "tabular-nums" },
  totalCap: { fontSize: 12, color: "#6B6B68" },
  strip: { display: "flex", gap: 2, height: 30, marginTop: -4 },
  tick: { flex: "1 1 0", minWidth: 0, borderRadius: 3, transitionProperty: "opacity", transitionDuration: "140ms" },
  tickDim: { opacity: 0.18 },
  rows: { display: "grid", margin: 0, padding: 0, listStyle: "none", borderRadius: 14, backgroundColor: "rgba(255,255,255,0.82)", overflow: "hidden" },
  row: {
    display: "grid",
    gridTemplateColumns: "10px minmax(0, 1fr) auto",
    alignItems: "center",
    columnGap: 10,
    paddingBlock: 10,
    paddingInline: 12,
    borderBottomWidth: { default: 1, ":last-child": 0 },
    borderBottomStyle: "solid",
    borderBottomColor: "rgba(0,0,0,0.045)",
    transitionProperty: "background-color",
    transitionDuration: "140ms",
  },
  rowHot: { backgroundColor: "#FFFFFF" },
  sw: { width: 10, height: 10, borderRadius: 3 },
  rowText: { display: "grid", gap: 2, minWidth: 0 },
  rowLabel: { fontSize: 13 },
  rowNote: { fontSize: 11, color: "#6B6B68", lineHeight: 1.35 },
  rowNum: { display: "grid", justifyItems: "end", gap: 2 },
  rowFig: { fontSize: 16, fontWeight: 300, fontVariantNumeric: "tabular-nums", lineHeight: 1.1 },
  rowPct: { fontSize: 11, color: "#6B6B68", fontVariantNumeric: "tabular-nums" },
  failed: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 10,
    width: "100%",
    minHeight: { default: 44, [PHONE]: 48 },
    paddingInline: 12,
    borderRadius: 14,
    backgroundColor: { default: "rgba(255,255,255,0.82)", ":hover": "#FFFFFF" },
    color: "#232322",
    fontFamily: "inherit",
    textAlign: "left",
    minWidth: 0,
  },
  failedFig: { fontSize: 18, fontWeight: 300, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums" },
  failedText: { fontSize: 12, color: "#6B6B68", flex: "1 1 auto", lineHeight: 1.3 },
  footActions: { display: "grid", gridAutoFlow: "column", gridAutoColumns: "minmax(0, 1fr)", gap: 8 },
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
    transform: { default: null, ":active": "scale(0.97)" },
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
  },
  note: { margin: 0, fontSize: 11, color: "#6B6B68", lineHeight: 1.4, marginTop: -4 },
})
