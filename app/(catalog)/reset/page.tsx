import type { Metadata } from "next"

import { Reset } from "@/components/account/reset"

export const metadata: Metadata = { title: "Reset password", robots: { index: false } }

export default function ResetPage() {
  return <Reset />
}
