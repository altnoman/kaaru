import * as stylex from "@stylexjs/stylex"
import {
  Analytics01Icon,
  Call02Icon,
  CloudIcon,
  CodeIcon,
  HelpCircleIcon,
  Home01Icon,
  Invoice01Icon,
  Message01Icon,
  PasswordValidationIcon,
  SmartPhone01Icon,
  Ticket01Icon,
  UserIdVerificationIcon,
} from "@hugeicons/core-free-icons"

import { sample } from "../_contract"
import { TopBar } from "./component"

/** The full nav as the source draws it: nine sections, the first one open. */
const nav = [
  { id: "overview", label: "Dashboard", icon: Home01Icon },
  { id: "numbers", label: "Phone numbers", icon: SmartPhone01Icon },
  { id: "voice", label: "Voice", icon: Call02Icon },
  { id: "sms", label: "SMS", icon: Message01Icon },
  { id: "pbx", label: "Cloud phone system", icon: CloudIcon },
  { id: "logs", label: "Logs and analytics", icon: Analytics01Icon },
  { id: "identities", label: "Identities and addresses", icon: UserIdVerificationIcon },
  { id: "apis", label: "APIs", icon: CodeIcon },
  { id: "otp", label: "OTP verify", icon: PasswordValidationIcon },
]

const actions = [
  { id: "billing", label: "Billing", icon: Invoice01Icon },
  { id: "tickets", label: "Support tickets", icon: Ticket01Icon },
  { id: "help", label: "Need help?", icon: HelpCircleIcon },
]

/** The bar on the soft gray canvas it sits on. */
export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <TopBar {...sample} brand={{ name: "Dialplan" }} nav={nav} activeNavId="overview" actions={actions} user={{ ...sample.user, role: "Owner" }} />
    </div>
  )
}

const styles = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: 120,
    backgroundColor: "#EEEEED",
    backgroundImage: "radial-gradient(120% 90% at 50% 38%, #E6E7E8 0%, #EEEEED 48%, #F5F5F4 100%)",
    color: "#232322",
    fontFamily: "var(--font-outfit), Outfit, ui-sans-serif, system-ui, sans-serif",
    fontSize: 14,
    letterSpacing: "0.005em",
  },
})
