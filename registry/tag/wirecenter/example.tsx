import * as stylex from "@stylexjs/stylex"

import { Tag } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.night)}>
        {/* The sage traffic tile over the night photo: the busiest-day callout. */}
        <div {...stylex.props(styles.panel, styles.sage)}>
          <Tag kind="callout" label="Busiest day" />
        </div>
      </div>
      <div {...stylex.props(styles.day)}>
        {/* White cards on the mint canvas: limits and projects, then key-number deltas. */}
        <div {...stylex.props(styles.panel, styles.white)}>
          <Tag label="OK" status="ok" />
          <Tag label="Watch" status="watch" />
          <Tag label="At limit" status="stop" />
          <Tag label="Off" status="off" />
        </div>
        <div {...stylex.props(styles.panel, styles.white)}>
          <Tag kind="change" label="+7.2% vs prior 30 days" direction="up" tone="good" />
          <Tag kind="change" label="+0.4 pts vs prior 30 days" direction="up" tone="bad" />
          <Tag kind="change" label="−3.1% vs prior 30 days" direction="down" tone="bad" />
          <Tag kind="change" label="No change" tone="neutral" />
        </div>
      </div>
    </div>
  )
}

const styles = stylex.create({
  page: { boxSizing: "border-box", width: "100%", minHeight: "100%", display: "flex", flexDirection: "column", fontFamily: "var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif" },
  night: {
    paddingBlock: 28,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#0B0F12",
    backgroundImage:
      "linear-gradient(180deg, rgba(6,10,12,.62) 0%, rgba(6,10,12,.34) 14%, rgba(6,10,12,.12) 32%, rgba(6,10,12,.08) 70%, rgba(6,10,12,.16) 100%), linear-gradient(90deg, rgba(6,10,12,.22) 0%, transparent 26%, transparent 74%, rgba(6,10,12,.22) 100%), url(/looks/wirecenter-backdrop.jpg)",
    backgroundSize: "cover",
    backgroundPosition: { default: "50% 50%", [PHONE]: "58% 0%" },
  },
  day: {
    flexGrow: 1,
    display: "flex",
    flexDirection: "column",
    gap: 16,
    paddingBlock: 28,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#ECEFEC",
    backgroundImage: "radial-gradient(circle at 1px 1px, #D3D9D4 1px, transparent 1.4px)",
    backgroundSize: "16px 16px",
  },
  panel: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 20,
    rowGap: 12,
    padding: { default: 20, [PHONE]: 18 },
    borderRadius: { default: 28, [PHONE]: 22 },
    backdropFilter: "blur(32px)",
    WebkitBackdropFilter: "blur(32px)",
  },
  sage: {
    backgroundColor: "rgba(225,240,232,.17)",
    backgroundImage:
      "radial-gradient(46% 42% at 100% 0%, rgba(190,225,208,.20) 0%, transparent 100%), linear-gradient(160deg, rgba(225,240,232,.17) 0%, rgba(225,240,232,.12) 70%, rgba(225,240,232,.17) 100%)",
  },
  white: { backgroundColor: "#FFFFFF", borderWidth: 1, borderStyle: "solid", borderColor: "#E0E5E1" },
})
