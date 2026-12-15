import { useId } from "react"
import * as stylex from "@stylexjs/stylex"

import type { StepProgressProps } from "../_contract"

/** A nano SIM: pale plastic with a cut corner and a metal contact pad. */
function Sim({ body, metal }: { body: string; metal: string }) {
  return (
    <svg viewBox="0 0 16 20" {...stylex.props(s.sim)}>
      {/* Body: white plastic, a darker rim and a lit top edge for thickness. */}
      <path d="M2 0.5H11L15.5 5V18A1.5 1.5 0 0 1 14 19.5H2A1.5 1.5 0 0 1 0.5 18V2A1.5 1.5 0 0 1 2 0.5Z" fill={`url(#${body})`} stroke="#A8A7A0" strokeWidth="0.8" />
      <path d="M2.2 1.4H10.6" stroke="#FFFFFF" strokeWidth="0.8" strokeLinecap="round" />
      {/* Contact pad: brushed metal with six contacts cut into it. */}
      <rect x="3" y="6" width="10" height="10.5" rx="1.8" fill={`url(#${metal})`} stroke="#8C8B84" strokeWidth="0.5" />
      <path d="M3 9.5H6.4V13H3M13 9.5H9.6V13H13M6.4 11.25H9.6M8 6V9.5M8 13V16.5" fill="none" stroke="#6B6A64" strokeWidth="0.55" />
    </svg>
  )
}

/**
 * A dashed rail with a gray dot for each step done, the waiting items as nano SIM cards parked on the
 * current step, and a closed gate for each step ahead. A dot-matrix count sits above when given.
 */
export function StepProgress({ steps, current, held, heldLabel, caption, heldCount, heldUnit }: StepProgressProps) {
  const uid = useId().replace(/:/g, "")
  const body = `sim-body-${uid}`
  const metal = `sim-metal-${uid}`
  const n = Math.max(1, steps.length)
  const sims = Math.max(1, heldCount ?? 1)
  return (
    <div {...stylex.props(s.root)}>
      {heldCount !== undefined ? (
        <span {...stylex.props(s.big)}>
          <span {...stylex.props(s.bigFigure)}>{heldCount}</span>
          {heldUnit ? <span {...stylex.props(s.bigNote)}>{heldUnit}</span> : null}
        </span>
      ) : null}
      {/* One grid for the marks and one for the names, so all the names share a baseline. */}
      <ol {...stylex.props(s.rail)}>
        <span aria-hidden {...stylex.props(s.railLine)} />
        <span aria-hidden {...stylex.props(s.railRow, s.cols(n))}>
          {steps.map((step, i) => (
            <span key={step.id} {...stylex.props(s.railCell, i === 0 && s.railStart, i === steps.length - 1 && s.railEnd)}>
              {i === current ? (
                <span {...stylex.props(s.sims)}>
                  <svg width="0" height="0" aria-hidden {...stylex.props(s.defs)}>
                    <defs>
                      <linearGradient id={body} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#FFFFFF" />
                        <stop offset="1" stopColor="#E2E1DA" />
                      </linearGradient>
                      <linearGradient id={metal} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#F2F1EC" />
                        <stop offset="0.45" stopColor="#B9B7AE" />
                        <stop offset="0.7" stopColor="#DCDAD2" />
                        <stop offset="1" stopColor="#A8A7A0" />
                      </linearGradient>
                    </defs>
                  </svg>
                  {Array.from({ length: sims }, (_, k) => (
                    <Sim key={k} body={body} metal={metal} />
                  ))}
                </span>
              ) : i > current ? (
                <span {...stylex.props(s.gate)} />
              ) : (
                <span {...stylex.props(s.stationDot)} />
              )}
            </span>
          ))}
        </span>
        <span {...stylex.props(s.railRow, s.cols(n))}>
          {steps.map((step, i) => (
            <li
              key={step.id}
              aria-current={i === current ? "step" : undefined}
              {...stylex.props(s.railCell, i === 0 && s.railStart, i === steps.length - 1 && s.railEnd, s.stepName, i === current && s.stepNameNow)}
            >
              {step.label}
            </li>
          ))}
        </span>
      </ol>
      {(held && heldLabel) || caption ? (
        <span {...stylex.props(s.notes)}>
          {held && heldLabel ? <span {...stylex.props(s.note, s.noteNow)}>{heldLabel}</span> : null}
          {caption ? <span {...stylex.props(s.note)}>{caption}</span> : null}
        </span>
      ) : null}
    </div>
  )
}

const s = stylex.create({
  root: { display: "grid", gap: 8, minWidth: 0, color: "#0E0E0C" },
  // The big figure: dot-matrix digits with a sans note on the same baseline.
  big: { display: "flex", alignItems: "baseline", gap: 4, fontSize: 26, lineHeight: 1, color: "#0E0E0C" },
  bigFigure: { fontFamily: '"Doto", ui-monospace, Menlo, monospace', fontWeight: 900 },
  bigNote: { whiteSpace: "nowrap", fontWeight: 400, fontSize: 11, letterSpacing: 0, color: "#6B6A64", marginLeft: 4 },
  // SIM cards parked at the current station, a closed gate before each step ahead.
  rail: { position: "relative", display: "grid", gap: 6, margin: 0, padding: 0, listStyle: "none" },
  railLine: { position: "absolute", left: 4, right: 4, top: 11, height: 2, borderRadius: 2, backgroundImage: "repeating-linear-gradient(90deg, #C9C8C0 0 4px, transparent 4px 7px)" },
  railRow: { position: "relative", display: "grid", alignItems: "center" },
  cols: (n: number) => ({ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }),
  railCell: { justifySelf: "center", display: "grid", placeItems: "center", minHeight: 0 },
  railStart: { justifySelf: "start" },
  railEnd: { justifySelf: "end" },
  stationDot: { width: 10, height: 10, borderRadius: 999, backgroundColor: "#8C8B84" },
  gate: { width: 4, height: 20, borderRadius: 2, backgroundColor: "#C9C8C0" },
  // The held items as nano SIMs side by side on a patch that breaks the line.
  sims: { display: "flex", gap: 3, height: 24, alignItems: "center", paddingInline: 4, backgroundColor: "#FBFBF9" },
  sim: { width: 16, height: 20, display: "block", overflow: "visible" },
  defs: { position: "absolute", width: 0, height: 0 },
  stepName: { fontSize: 10, lineHeight: 1.2, color: "#6B6A64", whiteSpace: "nowrap" },
  stepNameNow: { color: "#0E0E0C" },
  notes: { display: "grid", gap: 2 },
  note: { fontSize: 11, lineHeight: 1.35, color: "#6B6A64" },
  noteNow: { color: "#0E0E0C" },
})
