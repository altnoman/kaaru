import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { SeriesExplorer } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The night city photo under its two scrims, as behind the first screen. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <SeriesExplorer
        {...sample}
        series={sample.series.map((s, i) => ({ ...s, unit: ["messages", "messages", "min", "requests", "min"][i] }))}
        labels={{ ...sample.labels, peak: "Busiest day" }}
        menuLabel="Traffic"
        menu={[
          { id: "csv", label: "Export CSV" },
          { id: "analytics", label: "Open in Analytics" },
        ]}
      />
    </div>
  )
}

const styles = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: "100%",
    display: "flex",
    alignItems: "flex-end",
    paddingBlock: { default: 32, [PHONE]: 16 },
    paddingInline: { default: 24, [PHONE]: 16 },
    backgroundColor: "#0B0F12",
    backgroundImage:
      "linear-gradient(180deg, rgba(6,10,12,.62) 0%, rgba(6,10,12,.34) 14%, rgba(6,10,12,.12) 32%, rgba(6,10,12,.08) 70%, rgba(6,10,12,.16) 100%), linear-gradient(90deg, rgba(6,10,12,.22) 0%, transparent 26%, transparent 74%, rgba(6,10,12,.22) 100%), url(/looks/wirecenter-backdrop.jpg)",
    backgroundSize: "cover",
    backgroundPosition: { default: "50% 100%", [PHONE]: "58% 0%" },
    color: "#F3F5F6",
    fontFamily: "var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif",
    fontSize: 14,
    lineHeight: 1.45,
  },
})
