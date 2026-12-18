import type { Metadata } from "next"

import { AccountPage } from "@/components/account/account-page"
import { isOAuth } from "@/lib/oauth-providers"
import { readyProviders } from "@/lib/server/oauth"

export const metadata: Metadata = { title: "Account", robots: { index: false } }

export default async function Account({ searchParams }: { searchParams: Promise<{ taken?: string; github?: string }> }) {
  const { taken, github } = await searchParams
  const which = isOAuth(taken) ? taken : github === "taken" ? "github" : undefined
  return <AccountPage taken={which} providers={readyProviders()} />
}
