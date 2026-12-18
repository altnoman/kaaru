import * as stylex from "@stylexjs/stylex"

import { Tag } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      {/* An alert card: the dated pill, pressing and calm. */}
      <div {...stylex.props(styles.card)}>
        <Tag label="Dec 22" status="stop" />
        <Tag label="Last 24 h" status="watch" />
        <Tag label="In 9 days" status="ok" />
      </div>
      {/* Count badges on a thumbnail tile, and on a list row. */}
      <div {...stylex.props(styles.card)}>
        <span {...stylex.props(styles.thumb)}>
          <span {...stylex.props(styles.pin)}>
            <Tag kind="callout" label="63" />
          </span>
        </span>
        <span {...stylex.props(styles.thumb)}>
          <span {...stylex.props(styles.pin)}>
            <Tag kind="callout" label="0" tone="neutral" />
          </span>
        </span>
        <Tag kind="callout" label="2,418" />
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
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: 16,
    paddingBlock: 32,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, -apple-system, sans-serif",
  },
  card: { display: "flex", alignItems: "center", gap: 16, padding: 20, borderRadius: 20, backgroundColor: "#FFFFFF" },
  thumb: { position: "relative", display: "block", width: 56, height: 44, borderRadius: 10, backgroundColor: "#F4F4F3" },
  pin: { position: "absolute", top: -6, right: -8 },
})
