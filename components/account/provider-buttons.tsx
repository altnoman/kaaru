"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { signIn } from "next-auth/react"
import { GithubIcon, GoogleIcon } from "@hugeicons/core-free-icons"

import { Button } from "./form"

const NAME = { github: "GitHub", google: "Google" } as const

/** What went wrong when GitHub or Google sent someone back to sign-in. */
export function oauthMessage(error?: string, provider?: string) {
  if (!error) return null
  const name = provider === "google" ? "Google" : provider === "github" ? "GitHub" : "That sign-in"
  if (error === "email-taken")
    return `A Kaaru account already uses the email on that ${name} account. Sign in with it, then add ${name} under Account and sign-in methods.`
  return provider ? `${name} didn't sign you in. Try again.` : "That sign-in didn't work. Try again."
}

/** "Continue with GitHub" and "Continue with Google": one tap makes an account or signs in. */
export function ProviderButtons({ next, google }: { next: string; google: boolean }) {
  const [busy, setBusy] = useState<keyof typeof NAME | null>(null)
  const go = (p: keyof typeof NAME) => {
    setBusy(p)
    signIn(p, { redirectTo: next }).catch(() => setBusy(null))
  }
  return (
    <div {...stylex.props(st.stack)}>
      <Button kind="quiet" icon={GithubIcon} busy={busy === "github"} disabled={busy !== null} onClick={() => go("github")} data-sound="button">
        Continue with {NAME.github}
      </Button>
      {google ? (
        <Button kind="quiet" icon={GoogleIcon} busy={busy === "google"} disabled={busy !== null} onClick={() => go("google")} data-sound="button">
          Continue with {NAME.google}
        </Button>
      ) : null}
    </div>
  )
}

const st = stylex.create({
  stack: { display: "flex", flexDirection: "column", gap: 10 },
})
