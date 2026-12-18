import * as stylex from "@stylexjs/stylex"
import { Add01Icon, ArrowExpandDiagonal01Icon, Invoice03Icon, MinusSignIcon, MoreHorizontalIcon, Search01Icon } from "@hugeicons/core-free-icons"

import { sample } from "../_contract"
import { IconButton } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      {/* On the canvas: white discs. */}
      <div {...stylex.props(styles.row)}>
        <IconButton icon={Search01Icon} label="Search" tone="glass" />
        <IconButton icon={Invoice03Icon} label="Top-ups and invoices" tone="glass" />
      </div>
      {/* On a white card: gray discs, and the 44px stepper pair. */}
      <div {...stylex.props(styles.card)}>
        <IconButton {...sample} />
        <IconButton icon={ArrowExpandDiagonal01Icon} label="Expand renewals" />
        <IconButton icon={MoreHorizontalIcon} label="More actions" size={32} />
        <IconButton icon={MinusSignIcon} label="Fewer channels" size={44} />
        <IconButton icon={Add01Icon} label="More channels" size={44} />
      </div>
      {/* On a frosted card: the pale well fill. */}
      <div {...stylex.props(styles.glass)}>
        <IconButton icon={MoreHorizontalIcon} label="More actions" tone="tile" />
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
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
  },
  row: { display: "flex", gap: 10 },
  card: { display: "flex", alignItems: "center", gap: 10, padding: 20, borderRadius: 20, backgroundColor: "#FFFFFF" },
  glass: { display: "flex", gap: 10, padding: 20, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.62)", backdropFilter: "blur(24px) saturate(1.2)" },
})
