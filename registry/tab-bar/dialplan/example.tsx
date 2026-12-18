import * as stylex from "@stylexjs/stylex"
import { Analytics01Icon, Call02Icon, Home01Icon, MoreHorizontalIcon, SmartPhone01Icon } from "@hugeicons/core-free-icons"

import { sample } from "../_contract"
import { TabBar } from "./component"

/** The source's five tabs: Home, Numbers, Voice, Logs and More, over the soft gray canvas. */
const items = [
  { id: "home", label: "Home", icon: Home01Icon },
  { id: "numbers", label: "Numbers", icon: SmartPhone01Icon },
  { id: "voice", label: "Voice", icon: Call02Icon },
  { id: "logs", label: "Logs", icon: Analytics01Icon },
  { id: "more", label: "More", icon: MoreHorizontalIcon },
]

export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <TabBar {...sample} items={items} activeId="home" />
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
    paddingTop: 120,
    paddingBottom: 16,
    paddingInline: 16,
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, sans-serif",
    fontSize: 14,
    letterSpacing: "0.005em",
  },
})
