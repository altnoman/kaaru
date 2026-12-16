import * as stylex from "@stylexjs/stylex"
import type { CredentialsProps } from "../_contract"
import { sample } from "../_contract"
import { Credentials } from "./component"

/** The sample plus a setting kept on another page, with its Manage pill. */
const details: CredentialsProps = {
  ...sample,
  items: [...sample.items.slice(0, 3), { id: "tokens", label: "API tokens", kind: "setting", value: "3 active · newest created Nov 28", action: "Manage" }],
}

const PHONE = "@media (max-width: 860px)"

/** The page below the first screen: the mint canvas with its faint dot grid. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.slot)}>
        <Credentials {...details} />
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
  slot: { width: "100%", maxWidth: 332, minWidth: 0, display: "flex" },
})
