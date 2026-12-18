import * as stylex from "@stylexjs/stylex"

import { Figure } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.card)}>
        <Figure value="12,480" prefix="$" size="xl" caption="Available now" />
        <Figure value="2,960" prefix="$" size="l" caption="covered" />
        <Figure value="380" unit="ch" />
        <Figure value="72" unit="%" caption="covered" />
        <Figure value="18" unit="days" size="s" />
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
    paddingBlock: 32,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, -apple-system, sans-serif",
  },
  card: { display: "flex", flexWrap: "wrap", alignItems: "flex-end", columnGap: 36, rowGap: 20, padding: 20, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.62)" },
})
