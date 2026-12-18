import type { Metadata } from "next"

import { GlassArt } from "@/components/glass-art"
import { readyProviders } from "@/lib/server/oauth"
import { SignUp } from "@/components/account/sign-up"

export const metadata: Metadata = { title: "Make an account", robots: { index: false } }

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams
  return <SignUp next={next} providers={readyProviders()} art={<GlassArt name="person" size={72} />} />
}
