import type { Metadata } from "next"

import { AccountPage } from "@/components/account/account-page"

export const metadata: Metadata = { title: "Account", robots: { index: false } }

export default async function Account({ searchParams }: { searchParams: Promise<{ github?: string }> }) {
  const { github } = await searchParams
  return <AccountPage githubTaken={github === "taken"} />
}
