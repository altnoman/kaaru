"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"
import {
  Analytics01Icon,
  Call02Icon,
  DashboardSquare01Icon,
  FileScriptIcon,
  Invoice01Icon,
  Key01Icon,
  LayoutGridIcon,
  Message01Icon,
  Shield01Icon,
  SignalFull02Icon,
  SmartPhone01Icon,
  Video01Icon,
} from "@hugeicons/core-free-icons"

import { sample, type TopBarNavItem } from "../_contract"
import { TopBar } from "./component"

const PHONE = "@media (max-width: 860px)"

/** A disc split by a T-shaped channel, in ink. */
const mark = `data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><g fill='#0E0E0C'><path d='M2.136 8.4A10.5 10.5 0 0 1 21.864 8.4Z'/><path d='M1.548 11H10.7V22.419A10.5 10.5 0 0 1 1.548 11Z'/><path d='M13.3 11H22.452A10.5 10.5 0 0 1 13.3 22.419Z'/></g></svg>",
)}`

/** A full console nav: the home page alone, then three clusters of sections. */
const nav: TopBarNavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: DashboardSquare01Icon },
  { id: "billing", label: "Billing", icon: Invoice01Icon, group: "Control" },
  { id: "api", label: "API Settings", icon: Key01Icon, group: "Control" },
  { id: "fraud", label: "Fraud protection", icon: Shield01Icon, group: "Monitor" },
  { id: "logs", label: "Logs", icon: FileScriptIcon, group: "Monitor" },
  { id: "analytics", label: "Analytics", icon: Analytics01Icon, group: "Monitor" },
  { id: "delivery", label: "Delivery and Quality", icon: SignalFull02Icon, group: "Monitor" },
  { id: "apps", label: "Applications", icon: LayoutGridIcon, group: "Build" },
  { id: "numbers", label: "Phone Numbers", icon: SmartPhone01Icon, group: "Build" },
  { id: "messaging", label: "Messaging", icon: Message01Icon, group: "Build" },
  { id: "voice", label: "Voice", icon: Call02Icon, group: "Build" },
  { id: "video", label: "Video", icon: Video01Icon, group: "Build" },
]

export default function Example() {
  const [page, setPage] = useState("dashboard")
  const [scope, setScope] = useState(sample.scopeId)
  return (
    <div {...stylex.props(styles.page)}>
      <TopBar
        {...sample}
        brand={{ ...sample.brand, name: sample.brand?.name ?? sample.workspace, logo: mark }}
        actions={[]}
        searchPlaceholder="Search for help"
        nav={nav}
        activeNavId={page}
        onNavigate={setPage}
        scopeId={scope}
        onScopeChange={setScope}
      />
    </div>
  )
}

// Tieline's page: the warm canvas under its sky, lilac and aqua wash (the phone wash under 861px).
const styles = stylex.create({
  page: {
    boxSizing: "border-box",
    width: "100%",
    backgroundColor: "#F5F4EE",
    backgroundImage: {
      default:
        "radial-gradient(55% 95% at 22% 0%, rgba(140, 206, 246, 0.6), transparent 70%), radial-gradient(45% 90% at 88% 0%, rgba(186, 170, 246, 0.55), transparent 72%), radial-gradient(35% 70% at 58% 10%, rgba(160, 226, 236, 0.4), transparent 70%)",
      [PHONE]:
        "radial-gradient(130% 55% at 100% 0%, rgba(186, 170, 246, 0.65), transparent 70%), radial-gradient(110% 70% at 0% 0%, rgba(140, 206, 246, 0.75), transparent 70%), radial-gradient(70% 50% at 70% 45%, rgba(160, 226, 236, 0.4), transparent 70%)",
    },
    backgroundSize: "100% 560px",
    backgroundRepeat: "no-repeat",
  },
})
