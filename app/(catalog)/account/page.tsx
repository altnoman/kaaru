import type { Metadata } from "next"

import { googleReady } from "@/auth"
import { AccountPage } from "@/components/account/account-page"

export const metadata: Metadata = { title: "Account", robots: { index: false } }

export default async function Account({ searchParams }: { searchParams: Promise<{ github?: string; google?: string }> }) {
  const { github, google } = await searchParams
  return <AccountPage taken={github === "taken" ? "github" : google === "taken" ? "google" : undefined} google={googleReady()} />
}
