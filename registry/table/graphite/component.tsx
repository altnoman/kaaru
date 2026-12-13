import * as stylex from "@stylexjs/stylex"

import type { TableColumn, TableProps, TableRow, TableStatus } from "../_contract"

const PHONE = "@media (max-width: 767px)"

/**
 * A table inside a white card with 14px corners: muted 12px headers, 13px rows on gray hairlines
 * that warm on hover, and status as a pill whose fill weight carries the state (solid ink, outline,
 * soft gray) instead of traffic-light colors. On phones the rows become list cells with a title, a
 * muted line of detail and the status at the end.
 */
export function Table({ title, subtitle, columns, rows, statusTone }: TableProps) {
  const [lead, ...rest] = columns
  const status = columns.find((c) => c.kind === "status")
  const detail = rest.filter((c) => c !== status)

  return (
    <section {...stylex.props(styles.panel)}>
      <header {...stylex.props(styles.head)}>
        <h2 {...stylex.props(styles.title)}>{title}</h2>
        <p {...stylex.props(styles.sub)}>{subtitle}</p>
      </header>

      <div {...stylex.props(styles.scroll)}>
        <table {...stylex.props(styles.table)}>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" {...stylex.props(styles.th, c.kind === "number" && styles.end)}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} {...stylex.props(styles.tr)}>
                {columns.map((c, i) => (
                  <td key={c.key} {...stylex.props(styles.td, i === 0 && styles.lead, c.kind === "number" && styles.end, c.kind === "muted" && styles.muted)}>
                    <Cell column={c} row={r} statusTone={statusTone} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul {...stylex.props(styles.list)}>
        {rows.map((r) => (
          <li key={r.id} {...stylex.props(styles.cell)}>
            <span {...stylex.props(styles.cellMain)}>
              <span {...stylex.props(styles.cellTitle)}>{lead ? String(r[lead.key] ?? "") : r.id}</span>
              <span {...stylex.props(styles.cellDetail)}>
                {detail
                  .map((c) => String(r[c.key] ?? ""))
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </span>
            {status ? (
              <span {...stylex.props(styles.cellTrail)}>
                <Cell column={status} row={r} statusTone={statusTone} />
              </span>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  )
}

function Cell({ column, row, statusTone }: { column: TableColumn; row: TableRow; statusTone?: Record<string, TableStatus> }) {
  const v = row[column.key]
  const text = typeof v === "number" ? v.toLocaleString("en-US") : (v ?? "")
  if (column.kind !== "status") return <>{text}</>
  const tone = statusTone?.[String(v)] ?? "neutral"
  return <span {...stylex.props(styles.tag, tags[tone])}>{text}</span>
}

/** Fill weight, not hue: solid ink needs action, an outline needs a look, soft gray is settled. */
const tags = stylex.create({
  critical: { backgroundColor: "#1C1C1F", borderColor: "#1C1C1F", color: "#FFFFFF" },
  warning: { backgroundColor: "#FFFFFF", borderColor: "#C9C9CF", color: "#4A4A50" },
  positive: { backgroundColor: "#E8E8EB", borderColor: "#E8E8EB", color: "#4A4A50" },
  neutral: { backgroundColor: "#E8E8EB", borderColor: "#E8E8EB", color: "#4A4A50" },
})

const styles = stylex.create({
  panel: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    width: "100%",
    minWidth: 0,
    paddingBottom: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E3E3E6",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  head: { display: "flex", flexDirection: "column", gap: 2, paddingTop: 16, paddingInline: 16, paddingBottom: 12 },
  title: { margin: 0, fontSize: 15, fontWeight: 650, lineHeight: 1.3 },
  sub: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#7A7A82" },
  scroll: { display: { default: "block", [PHONE]: "none" }, overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 13, fontVariantNumeric: "tabular-nums" },
  th: {
    textAlign: "start",
    fontWeight: 500,
    fontSize: 12,
    color: "#7A7A82",
    paddingBlock: 8,
    paddingInline: 16,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "#E3E3E6",
    whiteSpace: "nowrap",
  },
  tr: { backgroundColor: { default: "transparent", ":hover": "#F7F7F8" } },
  td: {
    paddingBlock: 8,
    paddingInline: 16,
    color: "#1C1C1F",
    whiteSpace: "nowrap",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "#E3E3E6",
    verticalAlign: "middle",
  },
  lead: { fontWeight: 600 },
  end: { textAlign: "end" },
  muted: { color: "#7A7A82" },
  tag: {
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "center",
    height: 22,
    paddingInline: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    fontSize: 12,
    fontWeight: 600,
    whiteSpace: "nowrap",
  },
  list: { display: { default: "none", [PHONE]: "block" }, listStyle: "none", margin: 0, padding: 0 },
  cell: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    minHeight: 56,
    paddingBlock: 12,
    paddingInline: 16,
    boxSizing: "border-box",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "#E3E3E6",
  },
  cellMain: { display: "flex", flexDirection: "column", gap: 2, flexGrow: 1, minWidth: 0 },
  cellTitle: { fontSize: 15, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  cellDetail: { fontSize: 13, lineHeight: 1.4, color: "#7A7A82", fontVariantNumeric: "tabular-nums" },
  cellTrail: { flexShrink: 0, fontSize: 14, fontWeight: 600, textAlign: "end" },
})
