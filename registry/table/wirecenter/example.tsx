import * as stylex from "@stylexjs/stylex"
import { Add01Icon } from "@hugeicons/core-free-icons"

import type { TableProps } from "../_contract"
import { Table } from "./component"

const PHONE = "@media (max-width: 860px)"

/** A partner's book: the root project and its subprojects, with traffic and spend this month. */
const data: TableProps = {
  title: "Projects",
  subtitle: "The root project and its subprojects: traffic for the selected range, spend this month",
  action: "New Subproject",
  actionIcon: Add01Icon,
  searchPlaceholder: "Search by name",
  detailKey: "type",
  summaryKey: "spend",
  columns: [
    { key: "project", label: "Project" },
    { key: "type", label: "Type" },
    { key: "numbers", label: "Numbers", kind: "number" },
    { key: "calls", label: "Calls", kind: "number" },
    { key: "messages", label: "Messages", kind: "number" },
    { key: "ai", label: "AI minutes", kind: "number" },
    { key: "spend", label: "Spend this month", kind: "number" },
    { key: "status", label: "Status", kind: "status" },
  ],
  rows: [
    { id: "lakeside", project: "Lakeside Dental", type: "Subproject", numbers: 42, calls: 15880, messages: 71200, ai: 7420, spend: "$1,240", status: "CPS limit hit today" },
    { id: "northgate", project: "Northgate Family Dental", type: "Subproject", numbers: 38, calls: 13110, messages: 58400, ai: 6010, spend: "$1,010", status: "Campaign idle 52 days" },
    { id: "pinecrest", project: "Pinecrest Orthodontics", type: "Subproject", numbers: 31, calls: 11240, messages: 49800, ai: 5260, spend: "$860", status: "Active" },
    { id: "riverbend", project: "Riverbend Smiles", type: "Subproject", numbers: 29, calls: 10470, messages: 44100, ai: 4880, spend: "$790", status: "Active" },
    { id: "harbor", project: "Harbor Pediatric Dentistry", type: "Subproject", numbers: 26, calls: 8930, messages: 36700, ai: 4120, spend: "$640", status: "Campaign in review" },
    { id: "elm", project: "Elm Street Dental", type: "Subproject", numbers: 18, calls: 4060, messages: 0, ai: 2190, spend: "$310", status: "New · attestation C" },
    { id: "corvo", project: "Corvo Platform", type: "Root Project", numbers: 26, calls: 5250, messages: 12100, ai: 1500, spend: "$255", status: "Active" },
  ],
  statusTone: {
    "CPS limit hit today": "critical",
    "Campaign idle 52 days": "warning",
    "Campaign in review": "warning",
    "New · attestation C": "warning",
    Active: "positive",
  },
  rowMenu: [
    { id: "config", label: "Project configuration" },
    { id: "statement", label: "Statement" },
    { id: "transfer", label: "Transfer numbers" },
  ],
}

/** The page below the first screen: the mint canvas with its faint dot grid. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.slot)}>
        <Table {...data} />
      </div>
    </div>
  )
}

const styles = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: "100%",
    display: "flex",
    justifyContent: "flex-start",
    paddingBlock: 24,
    paddingInline: { default: 24, [PHONE]: 16 },
    backgroundColor: "#ECEFEC",
    backgroundImage: "radial-gradient(circle at 1px 1px, #D3D9D4 1px, transparent 1.4px)",
    backgroundSize: "16px 16px",
    color: "#10161A",
    fontFamily: "var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1",
  },
  slot: { width: "100%", maxWidth: 1045, minWidth: 0, display: "flex" },
})
