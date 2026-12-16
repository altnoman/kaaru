import * as stylex from "@stylexjs/stylex"
import { Cancel01Icon, MoreHorizontalIcon, TransactionHistoryIcon } from "@hugeicons/core-free-icons"

import { IconButton } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      {/* The smoked-glass balance card: the history button. */}
      <div {...stylex.props(styles.surface, styles.glass)}>
        <IconButton icon={TransactionHistoryIcon} label="Payment history" tone="glass" size={38} />
      </div>
      {/* The sage traffic tile: a ⋯ menu trigger. */}
      <div {...stylex.props(styles.surface, styles.sage)}>
        <IconButton icon={MoreHorizontalIcon} label="Traffic options" tone="tile" size={32} hasPopup="menu" expanded={false} />
      </div>
      {/* A white sheet: close, and a row's ⋯ at 32. */}
      <div {...stylex.props(styles.surface, styles.white)}>
        <IconButton icon={Cancel01Icon} label="Close" />
        <IconButton icon={MoreHorizontalIcon} label="Options for Voice routing" size={32} hasPopup="menu" expanded={false} />
        <IconButton icon={Cancel01Icon} label="Close" tone="solid" />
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
    alignItems: "center",
    gap: 16,
    paddingBlock: 32,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#0B0F12",
    backgroundImage:
      "linear-gradient(180deg, rgba(6,10,12,.62) 0%, rgba(6,10,12,.34) 14%, rgba(6,10,12,.12) 32%, rgba(6,10,12,.08) 70%, rgba(6,10,12,.16) 100%), linear-gradient(90deg, rgba(6,10,12,.22) 0%, transparent 26%, transparent 74%, rgba(6,10,12,.22) 100%), url(/looks/wirecenter-backdrop.jpg)",
    backgroundSize: "cover",
    backgroundPosition: { default: "50% 50%", [PHONE]: "58% 0%" },
  },
  surface: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    padding: 20,
    borderRadius: 28,
    backdropFilter: "blur(32px)",
    WebkitBackdropFilter: "blur(32px)",
  },
  glass: {
    backgroundColor: "rgba(255,255,255,.10)",
    backgroundImage:
      "radial-gradient(120% 70% at 12% 18%, rgba(150,185,225,.10) 0%, transparent 62%), radial-gradient(90% 60% at 92% 96%, rgba(225,180,160,.08) 0%, transparent 70%), linear-gradient(180deg, rgba(255,255,255,.10) 0%, rgba(255,255,255,.07) 100%)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.14)",
  },
  sage: {
    backgroundColor: "rgba(225,240,232,.17)",
    backgroundImage:
      "radial-gradient(46% 42% at 100% 0%, rgba(190,225,208,.20) 0%, transparent 100%), linear-gradient(160deg, rgba(225,240,232,.17) 0%, rgba(225,240,232,.12) 70%, rgba(225,240,232,.17) 100%)",
  },
  white: { backgroundColor: "#FFFFFF", borderWidth: 1, borderStyle: "solid", borderColor: "#E0E5E1" },
})
