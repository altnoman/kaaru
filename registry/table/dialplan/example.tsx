import * as stylex from "@stylexjs/stylex"

import type { TableProps } from "../_contract"
import { Table } from "./component"

const PHONE = "@media (max-width: 860px)"

const raw = [
  { country: "United States", numbers: 912, channels: 140, calls: 318400, asr: 67.1, spend: 13480 },
  { country: "United Kingdom", numbers: 384, channels: 64, calls: 142900, asr: 64.8, spend: 6210 },
  { country: "Germany", numbers: 296, channels: 52, calls: 98300, asr: 63.2, spend: 4870 },
  { country: "Netherlands", numbers: 184, channels: 28, calls: 51200, asr: 68.9, spend: 2410 },
  { country: "Sweden", numbers: 142, channels: 20, calls: 38600, asr: 70.2, spend: 1920 },
  { country: "Spain", numbers: 128, channels: 18, calls: 42800, asr: 61.5, spend: 1880 },
  { country: "France", numbers: 104, channels: 16, calls: 31900, asr: 65.7, spend: 1560 },
  { country: "Canada", numbers: 96, channels: 14, calls: 27400, asr: 66.3, spend: 1210 },
  { country: "Belgium", numbers: 58, channels: 8, calls: 14600, asr: 69.0, spend: 690 },
  { country: "Brazil", numbers: 52, channels: 8, calls: 19800, asr: 58.4, spend: 1140 },
  { country: "Ireland", numbers: 24, channels: 4, calls: 9800, asr: 67.4, spend: 410 },
  { country: "Poland", numbers: 18, channels: 4, calls: 7200, asr: 64.1, spend: 290 },
  { country: "Mexico", numbers: 12, channels: 2, calls: 6100, asr: 59.7, spend: 330 },
  { country: "Australia", numbers: 8, channels: 2, calls: 3400, asr: 66.0, spend: 180 },
]

/** Where an account's numbers, channels and inbound traffic sit, sorted by numbers, top six first. */
const data: TableProps = {
  title: "Numbers by country",
  subtitle: "Where numbers, channels and inbound traffic sit, last 30 days",
  searchPlaceholder: "Search a country",
  columns: [
    { key: "country", label: "Country" },
    { key: "numbers", label: "Numbers", format: "int", short: "numbers" },
    { key: "channels", label: "Channels", format: "int" },
    { key: "calls", label: "Inbound calls", format: "int", short: "calls", compact: true },
    { key: "asr", label: "ASR", format: "pct" },
    { key: "spend", label: "Inbound spend", format: "usd", short: "spend" },
  ],
  rows: raw.map((r) => ({
    id: r.country.toLowerCase().replace(/\s+/g, "-"),
    ...r,
    meta: `${r.channels} channels · ASR ${r.asr.toFixed(1)}% · $${r.spend.toLocaleString("en-US")}`,
  })),
  sort: { key: "numbers", dir: "desc" },
  limit: 6,
  metaKey: "meta",
  phoneSort: ["numbers", "calls", "spend"],
}

/** The table on Dialplan's luminous gray canvas. */
export default function Example() {
  return (
    <div {...stylex.props(s.page)}>
      <Table {...data} />
    </div>
  )
}

const s = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    minWidth: 0,
    padding: { default: 24, [PHONE]: 16 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
  },
})
