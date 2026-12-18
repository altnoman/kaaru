import type { Metadata } from "next"

import { GlassArt } from "@/components/glass-art"
import { Reset } from "@/components/account/reset"

export const metadata: Metadata = { title: "Reset password", robots: { index: false } }

export default function ResetPage() {
  return <Reset art={<GlassArt name="lock" size={72} />} />
}
