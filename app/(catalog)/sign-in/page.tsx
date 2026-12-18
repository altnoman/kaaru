import type { Metadata } from "next"

import { GlassArt } from "@/components/glass-art"
import { readyProviders } from "@/lib/server/oauth"
import { SignIn } from "@/components/account/sign-in"

export const metadata: Metadata = { title: "Sign in", robots: { index: false } }

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; provider?: string }> }) {
  const { next, error, provider } = await searchParams
  return <SignIn next={next} error={error} provider={provider} providers={readyProviders()} art={<GlassArt name="key" size={72} />} />
}
