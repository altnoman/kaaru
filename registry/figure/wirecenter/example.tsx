import * as stylex from "@stylexjs/stylex"

import { samples } from "../_contract"
import { Figure } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  const dark = samples.filter((f) => f.tone === "dark")
  const light = samples.filter((f) => f.tone !== "dark")
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.night)}>
        {/* The smoked-glass balance card over the night photo. */}
        <div {...stylex.props(styles.panel, styles.glass)}>
          {dark.map((f) => (
            <Figure key={f.value} {...f} />
          ))}
        </div>
      </div>
      <div {...stylex.props(styles.day)}>
        {/* A white key-numbers card on the mint canvas. */}
        <div {...stylex.props(styles.panel, styles.white)}>
          {light.map((f) => (
            <Figure key={f.value} {...f} />
          ))}
        </div>
      </div>
    </div>
  )
}

const styles = stylex.create({
  page: { boxSizing: "border-box", width: "100%", minHeight: "100%", display: "flex", flexDirection: "column" },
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
    paddingBlock: 28,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#ECEFEC",
    backgroundImage: "radial-gradient(circle at 1px 1px, #D3D9D4 1px, transparent 1.4px)",
    backgroundSize: "16px 16px",
  },
  panel: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "baseline",
    columnGap: 32,
    rowGap: 16,
    padding: { default: 20, [PHONE]: 18 },
    borderRadius: { default: 28, [PHONE]: 22 },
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
  white: { backgroundColor: "#FFFFFF", borderWidth: 1, borderStyle: "solid", borderColor: "#E0E5E1" },
})
