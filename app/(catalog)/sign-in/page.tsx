import type { Metadata } from "next"

import { SignIn } from "@/components/account/sign-in"

export const metadata: Metadata = { title: "Sign in", robots: { index: false } }

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams
  return <SignIn next={next} error={error} />
}
