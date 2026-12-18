import type { Metadata } from "next"

import { googleReady } from "@/auth"
import { GlassArt } from "@/components/glass-art"
import { SignIn } from "@/components/account/sign-in"

export const metadata: Metadata = { title: "Sign in", robots: { index: false } }

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; provider?: string }> }) {
  const { next, error, provider } = await searchParams
  return <SignIn next={next} error={error} provider={provider} google={googleReady()} art={<GlassArt name="key" size={72} />} />
}
