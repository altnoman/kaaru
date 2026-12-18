"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { signIn } from "next-auth/react"
import type { IconSvgElement } from "@hugeicons/react"
import { DiscordIcon, GithubIcon, GitlabIcon, GoogleIcon, Linkedin01Icon, MicrosoftIcon, NewTwitterIcon, Facebook01Icon } from "@hugeicons/core-free-icons"

import { OAUTH, OAUTH_NAME, type OAuthId } from "@/lib/oauth-providers"
import { Button, Or } from "./form"

const PHONE = "@media (max-width: 639px)"

const ICON: Record<OAuthId, IconSvgElement> = {
  google: GoogleIcon,
  github: GithubIcon,
  "microsoft-entra-id": MicrosoftIcon,
  linkedin: Linkedin01Icon,
  facebook: Facebook01Icon,
  twitter: NewTwitterIcon,
  discord: DiscordIcon,
  gitlab: GitlabIcon,
}

/** What went wrong when a service sent someone back to sign-in. */
export function oauthMessage(error?: string, provider?: string) {
  if (!error) return null
  const name = provider && provider in OAUTH_NAME ? OAUTH_NAME[provider as OAuthId] : null
  if (error === "email-taken" && name)
    return `A Kaaru account already uses the email on that ${name} account. Sign in with it, then add ${name} under Account and sign-in methods.`
  return name ? `${name} didn't sign you in. Try again.` : "That sign-in didn't work. Try again."
}

/**
 * "Continue with …" for each sign-in service that's set up. One tap makes an account or signs in.
 * A few read in full; past two they sit in a grid of names under "or continue with".
 */
export function ProviderButtons({ next, providers }: { next: string; providers: OAuthId[] }) {
  const [busy, setBusy] = useState<OAuthId | null>(null)
  const shown = OAUTH.filter((p) => providers.includes(p))
  if (!shown.length) return null
  const grid = shown.length > 2
  const go = (p: OAuthId) => {
    setBusy(p)
    signIn(p, { redirectTo: next }).catch(() => setBusy(null))
  }
  return (
    <>
      <Or>{grid ? "or continue with" : "or"}</Or>
      <div role="group" aria-label="Continue with another account" {...stylex.props(st.list, grid && st.grid)}>
        {shown.map((p) => (
          <Button
            key={p}
            kind="quiet"
            icon={ICON[p]}
            busy={busy === p}
            disabled={busy !== null}
            onClick={() => go(p)}
            aria-label={`Continue with ${OAUTH_NAME[p]}`}
            data-sound="button"
          >
            {grid ? OAUTH_NAME[p] : `Continue with ${OAUTH_NAME[p]}`}
          </Button>
        ))}
      </div>
    </>
  )
}

const st = stylex.create({
  list: { display: "flex", flexDirection: "column", gap: 10 },
  grid: { display: "grid", gridTemplateColumns: { default: "1fr 1fr", [PHONE]: "1fr 1fr" }, gap: 10 },
})
