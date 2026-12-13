"use client"

import { useState, type CSSProperties } from "react"
import * as stylex from "@stylexjs/stylex"

import type { ActionQueueProps, QueueChip, QueueGroup, QueueRow } from "../_contract"

const MOBILE = "@media (max-width: 767px)"
const COARSE = "@media (pointer: coarse)"

/**
 * Work grouped in soft blue trays set 8px inside a white card. Each tray's header names who has to move,
 * with one small action for the whole tray; its white rows carry a face (or a dashed circle when nobody
 * has taken it), what it is and a quiet line, the amount, and the time chip: hatched when over, light
 * blue when soon, gray when it can wait. Acting fades the rows to their done note and offers Undo.
 */
export function ActionQueue({ title, note, groups, undoLabel = "Undo", onAction }: ActionQueueProps) {
  const [doneGroups, setDoneGroups] = useState<string[]>([])
  const [doneRows, setDoneRows] = useState<string[]>([])
  const live = groups.filter((g) => g.rows.length > 0)

  const toggleGroup = (g: QueueGroup, on: boolean) => {
    setDoneGroups((x) => (on ? [...x, g.id] : x.filter((i) => i !== g.id)))
    if (on) onAction?.(g.id)
  }
  const toggleRow = (g: QueueGroup, r: QueueRow, on: boolean) => {
    setDoneRows((x) => (on ? [...x, r.id] : x.filter((i) => i !== r.id)))
    if (on) onAction?.(g.id, r.id)
  }

  return (
    <section {...stylex.props(s.block)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        {note ? <span {...stylex.props(s.headNote)}>{note}</span> : null}
      </header>

      {live.map((g, gi) => {
        const groupDone = doneGroups.includes(g.id)
        // A tray of rows nobody owns reads as that party's own list: its name in ink, a quiet action.
        const owned = g.rows.some((r) => r.person !== undefined)
        return (
          <div key={g.id} {...stylex.props(s.group, gi === live.length - 1 && s.groupLast)}>
            {g.action ? (
              <div {...stylex.props(s.groupHead)}>
                <p {...stylex.props(s.groupTitle, !owned && s.groupName)}>{g.title}</p>
                {groupDone ? (
                  <span {...stylex.props(s.when)}>
                    {g.doneLabel}
                    <button type="button" onClick={() => toggleGroup(g, false)} {...stylex.props(s.textBtn)}>
                      {undoLabel}
                    </button>
                  </span>
                ) : (
                  <button type="button" onClick={() => toggleGroup(g, true)} {...stylex.props(s.btn, s.sm, owned ? s.primary : s.secondary)}>
                    {g.action}
                  </button>
                )}
              </div>
            ) : (
              <p {...stylex.props(s.groupTitle, !owned && s.groupName)}>{g.title}</p>
            )}
            <ul {...stylex.props(s.rows)}>
              {g.rows.map((r) => (
                <Row
                  key={r.id}
                  row={r}
                  faded={groupDone && r.doneLabel !== undefined}
                  taken={doneRows.includes(r.id)}
                  undoLabel={undoLabel}
                  onTake={(on) => toggleRow(g, r, on)}
                />
              ))}
            </ul>
          </div>
        )
      })}
    </section>
  )
}

function Row({ row, faded, taken, undoLabel, onTake }: { row: QueueRow; faded: boolean; taken: boolean; undoLabel: string; onTake: (on: boolean) => void }) {
  const lead = row.person !== undefined
  // Columns follow what the row carries, the way the source lays out each kind of row.
  const desk = [lead && "28px", "minmax(0, 1fr)", row.amount && "auto", row.chip && (row.amount ? "104px" : "auto"), row.action && "auto"].filter(Boolean).join(" ")
  const mob = [lead && "28px", "minmax(0, 1fr)", row.action && "auto"].filter(Boolean).join(" ")
  const cols = { "--aq-cols": desk, "--aq-mcols": mob } as CSSProperties

  return (
    <li {...stylex.props(s.row, faded && s.rowDone)} style={cols}>
      {row.person ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={row.person.avatar} alt={row.person.name} width={row.amount ? 24 : 28} height={row.amount ? 24 : 28} {...stylex.props(s.avatar, row.amount ? s.avatar24 : s.avatar28)} />
      ) : row.person === null ? (
        <span aria-hidden {...stylex.props(s.nobody)} />
      ) : null}
      <span {...stylex.props(s.text)}>
        <span {...stylex.props(s.what)}>{row.title}</span>
        {row.meta ? <span {...stylex.props(s.sub)}>{row.meta}</span> : null}
        {row.person === null ? <span {...stylex.props(s.sr)}>Nobody has taken this yet.</span> : null}
      </span>
      {row.amount ? <span {...stylex.props(s.money)}>{row.amount}</span> : null}
      {faded ? (
        <span {...stylex.props(s.doneNote, s.duePlace, !lead && s.dueSolo)}>{row.doneLabel}</span>
      ) : row.chip ? (
        <Chip chip={row.chip} lead={lead} />
      ) : null}
      {row.action ? (
        taken ? (
          <span {...stylex.props(s.when)}>
            {row.doneLabel}
            <button type="button" onClick={() => onTake(false)} {...stylex.props(s.textBtn)}>
              {undoLabel}
            </button>
          </span>
        ) : (
          <button type="button" onClick={() => onTake(true)} {...stylex.props(s.btn, s.sm, s.secondary)}>
            {row.action}
          </button>
        )
      ) : null}
    </li>
  )
}

function Chip({ chip, lead }: { chip: QueueChip; lead: boolean }) {
  return (
    <span {...stylex.props(s.due, chip.tone === "over" ? s.dueOver : chip.tone === "soon" ? s.dueHour : s.dueLater, s.duePlace, !lead && s.dueSolo)}>
      {chip.text}
    </span>
  )
}

const s = stylex.create({
  block: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    width: "100%",
    height: "100%",
    boxSizing: "border-box",
    // Trays sit 8px in from the card edge.
    padding: { default: 8, [MOBILE]: 6 },
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(42,51,66,0.075)",
    borderRadius: 16,
    minWidth: 0,
    color: "#2A3342",
    fontFamily: "inherit",
  },
  head: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 12,
    paddingInline: { default: 14, [MOBILE]: 12 },
    paddingTop: { default: 14, [MOBILE]: 12 },
    paddingBottom: 8,
  },
  title: { margin: 0, fontSize: 17, fontWeight: 500, color: "#2A3342", letterSpacing: "-0.01em" },
  headNote: { fontSize: 12.5, color: "#6E7480", whiteSpace: "nowrap" },
  // Each group is a soft tray: its header names who has to move, its rows are the work.
  group: { display: "grid", gap: 2, padding: { default: 6, [MOBILE]: 4 }, borderRadius: 14, backgroundColor: "#F5F7FA" },
  // The last tray takes up any height left over, so side-by-side cards end together.
  groupLast: { flexGrow: 1, alignContent: "start" },
  groupHead: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: 34, paddingInlineEnd: 4 },
  groupTitle: { margin: 0, paddingInline: 10, fontSize: 12.5, fontWeight: 500, color: "#5E6673", lineHeight: 1.4, paddingBlock: 8 },
  groupName: { color: "#2A3342" },
  rows: { listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 2 },
  row: {
    display: "grid",
    rowGap: 6,
    gridTemplateColumns: { default: "var(--aq-cols)", [MOBILE]: "var(--aq-mcols)" },
    alignItems: "center",
    columnGap: 12,
    paddingInline: 10,
    paddingBlock: 10,
    borderRadius: 10,
    // A hairline holds each white row on the tinted tray.
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(42,51,66,0.04)",
    color: "#2A3342",
    backgroundColor: "#FFFFFF",
  },
  rowDone: { opacity: 0.45 },
  avatar: { display: "block", borderRadius: 999, objectFit: "cover", flexShrink: 0, backgroundColor: "#F4F4F5" },
  avatar24: { width: 24, height: 24 },
  avatar28: { width: 28, height: 28 },
  nobody: { width: 28, height: 28, borderRadius: 999, borderWidth: 1, borderStyle: "dashed", borderColor: "#6E7480", boxSizing: "border-box" },
  text: { display: "grid", gap: 2, minWidth: 0, lineHeight: 1.4 },
  what: { fontSize: 13.5, fontWeight: 500, textWrap: "pretty" },
  sub: { margin: 0, fontSize: 12.5, color: "#5E6673", textWrap: "pretty" },
  money: {
    fontSize: 13,
    color: "#5E6673",
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
    textAlign: "end",
    display: { default: "block", [MOBILE]: "none" },
  },
  when: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    fontSize: 12.5,
    color: "#5E6673",
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
    justifySelf: "end",
  },
  due: {
    justifySelf: "start",
    alignSelf: "center",
    paddingBlock: 3,
    paddingInline: 8,
    borderRadius: 7,
    fontSize: 12,
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
  },
  dueOver: {
    color: "#2A3342",
    fontWeight: 600,
    backgroundColor: "rgba(29,81,141,0.07)",
    backgroundImage: "repeating-linear-gradient(135deg, rgba(29,81,141,0.12) 0 1px, transparent 1px 6px)",
  },
  dueHour: { color: "#2A3342", fontWeight: 500, backgroundColor: "rgba(183,211,252,0.35)" },
  // Same chip as the others, so every time reads as one kind of thing; only the fill says how close it is.
  dueLater: { color: "#5E6673", backgroundColor: "#F4F4F5" },
  // On a phone the time drops under the text instead of squeezing it.
  duePlace: {
    justifySelf: { default: "end", [MOBILE]: "start" },
    gridColumn: { default: "auto", [MOBILE]: "2" },
    gridRow: { default: "auto", [MOBILE]: "2" },
  },
  dueSolo: { gridColumn: { default: "auto", [MOBILE]: "1" } },
  doneNote: { justifySelf: "end", fontSize: 12, color: "#5E6673", whiteSpace: "nowrap" },
  btn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    fontFamily: "inherit",
    fontWeight: 500,
    whiteSpace: "nowrap",
    cursor: "pointer",
    transitionProperty: "background-color, border-color, color",
    transitionDuration: "140ms",
    outline: { default: "none", ":focus-visible": "2px solid rgba(29,81,141,0.35)" },
    outlineOffset: 2,
  },
  sm: { height: { default: 28, [COARSE]: 36 }, paddingInline: 10, fontSize: 12.5 },
  primary: {
    backgroundColor: { default: "#1D518D", ":hover": "#245FA3" },
    borderColor: { default: "#1D518D", ":hover": "#245FA3" },
    color: "#FFFFFF",
  },
  secondary: {
    backgroundColor: { default: "#FFFFFF", ":hover": "#FAFAFA" },
    borderColor: "rgba(42,51,66,0.075)",
    color: "#2A3342",
  },
  // The quiet alternative: underlined text, no box.
  textBtn: {
    borderWidth: 0,
    padding: 0,
    backgroundColor: "transparent",
    color: { default: "#2A3342", ":hover": "#5E6673" },
    fontFamily: "inherit",
    fontSize: 13,
    fontWeight: 500,
    textDecoration: "underline",
    textUnderlineOffset: 3,
    textDecorationColor: "rgba(42,51,66,0.11)",
    cursor: "pointer",
    whiteSpace: "nowrap",
    borderRadius: 4,
    outline: { default: "none", ":focus-visible": "2px solid rgba(29,81,141,0.35)" },
    outlineOffset: 2,
  },
  sr: { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" },
})
