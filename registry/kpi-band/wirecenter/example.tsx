import * as stylex from "@stylexjs/stylex"
import { sample } from "../_contract"
import { KpiBand } from "./component"

const PHONE = "@media (max-width: 860px)"

/** The page below the first screen: the mint canvas with its faint dot grid. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.slot)}>
        <KpiBand {...sample} />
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
  slot: { width: "100%", maxWidth: 1392, minWidth: 0, display: "flex" },
})
