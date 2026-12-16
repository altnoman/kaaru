import * as stylex from "@stylexjs/stylex"
import {
  AiBrain01Icon,
  CallOutgoing01Icon,
  Key01Icon,
  Plug01Icon,
  ServerStack01Icon,
  SourceCodeIcon,
  UserIcon,
  Video01Icon,
  WorkflowSquare03Icon,
} from "@hugeicons/core-free-icons"

import type { QuickActionsProps } from "../_contract"
import { QuickActions } from "./component"

/** Nine create shortcuts, as the source shows them. */
const create: QuickActionsProps = {
  title: "Create",
  subtitle: "New resources in the selected project",
  actions: [
    { id: "agent", label: "AI Agent", description: "A voice agent with prompts, voices and functions", icon: AiBrain01Icon },
    { id: "flow", label: "Call Flow", description: "Drag-and-drop call routing", icon: WorkflowSquare03Icon },
    { id: "script", label: "Script", description: "Hosted call scripts", icon: SourceCodeIcon },
    { id: "sip", label: "SIP", description: "An endpoint and its credentials", icon: CallOutgoing01Icon },
    { id: "subscriber", label: "Subscriber", description: "An end-user identity, $3 a month", icon: UserIcon },
    { id: "video", label: "Video Room", description: "A conference room", icon: Video01Icon },
    { id: "relay", label: "Relay Application", description: "Route calls to a realtime SDK app", icon: ServerStack01Icon },
    { id: "connector", label: "FreeSWITCH Connector", description: "Link a self-hosted FreeSWITCH", icon: Plug01Icon },
    { id: "keys", label: "API Credentials", description: "Tokens and a signing key", icon: Key01Icon },
  ],
}

const PHONE = "@media (max-width: 860px)"

/** The page below the first screen: the mint canvas with its faint dot grid. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.slot)}>
        <QuickActions {...create} />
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
  slot: { width: "100%", maxWidth: 1045, minWidth: 0, display: "flex" },
})
