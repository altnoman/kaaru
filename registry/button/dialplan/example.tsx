import * as stylex from "@stylexjs/stylex"
import { Invoice03Icon, PlusSignIcon } from "@hugeicons/core-free-icons"

import { sample } from "../_contract"
import { Button } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      {/* The page header's one action, then the small one in a card head. */}
      <div {...stylex.props(styles.row)}>
        <Button {...sample} />
        <Button label="Add funds" icon={PlusSignIcon} size="s" />
        <Button label="Add $2,140" />
      </div>
      {/* On a white card: the quiet pills and a text action. */}
      <div {...stylex.props(styles.card)}>
        <Button label="Add funds" tone="quiet" />
        <Button label="What renews Dec 22–28" tone="quiet" />
        <Button label="Top-ups and invoices" icon={Invoice03Icon} tone="quiet" />
        <Button label="Snooze 24 hours" plain />
      </div>
      {/* A sheet's footer: the main action fills it. */}
      <div {...stylex.props(styles.foot)}>
        <Button label="Add $2,140" tone="ink" stretch />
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
    flexDirection: "column",
    alignItems: "flex-start",
    gap: 16,
    paddingBlock: 32,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, -apple-system, sans-serif",
    fontSize: 14,
  },
  row: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 },
  card: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, padding: 20, borderRadius: 20, backgroundColor: "#FFFFFF" },
  foot: {
    boxSizing: "border-box",
    display: "flex",
    width: 440,
    maxWidth: "100%",
    paddingInline: 20,
    paddingTop: 14,
    paddingBottom: 18,
    borderRadius: 20,
    backgroundColor: "rgba(250,250,249,0.94)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(0,0,0,0.07)",
  },
})
