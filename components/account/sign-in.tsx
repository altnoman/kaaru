"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { startAuthentication } from "@simplewebauthn/browser"
import { FaceIdIcon, FingerPrintIcon, Key01Icon, SecurityCheckIcon } from "@hugeicons/core-free-icons"

import { passkeySignInOptions } from "@/lib/actions/auth"
import { useAccount } from "@/lib/account"
import { AuthFrame, Button, Field, FormError, Methods, Note, TextLink } from "./form"
import type { OAuthId } from "@/lib/oauth-providers"
import { oauthMessage, ProviderButtons } from "./provider-buttons"
import { credentialSignIn, passkeyError, passkeysWork, safeNext } from "./shared"
import { guessCountry } from "./form"

type Method = "password" | "fingerprint" | "face" | "authenticator"

export function SignIn({ next: rawNext, error: oauthError, provider, providers, art }: { next?: string; error?: string; provider?: string; providers: OAuthId[]; art?: React.ReactNode }) {
  const next = safeNext(rawNext)
  const router = useRouter()
  const me = useAccount()
  const [method, setMethod] = useState<Method>("password")
  const [identifier, setIdentifier] = useState("")
  const [password, setPassword] = useState("")
  const [code, setCode] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(() => oauthMessage(oauthError, provider))
  const [canPasskey, setCanPasskey] = useState(true)

  useEffect(() => setCanPasskey(passkeysWork()), [])
  useEffect(() => {
    if (me) router.replace(next)
  }, [me, next, router])

  const done = (e: string | null) => {
    setBusy(false)
    if (e) setError(e)
    else router.replace(next)
  }

  const withPasskey = async () => {
    setError(null)
    setBusy(true)
    try {
      const options = await passkeySignInOptions()
      const response = await startAuthentication({ optionsJSON: options })
      done(await credentialSignIn("passkey", { response: JSON.stringify(response) }))
    } catch (e) {
      done(passkeyError(e))
    }
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (method === "fingerprint" || method === "face") return withPasskey()
    if (!identifier.trim()) return setError("Enter your email, phone number, username or account ID.")
    setBusy(true)
    const country = guessCountry()
    if (method === "password") done(await credentialSignIn("password", { identifier, password, country }))
    else done(await credentialSignIn("totp", { identifier, code, country }))
  }

  const device = method === "fingerprint" || method === "face"

  return (
    <AuthFrame
      art={art}
      title="Sign in to Kaaru"
      subtitle="Your saved parts, folders and settings follow you to any device."
      foot={
        <>
          New here? <TextLink href={`/sign-up${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}>Make an account</TextLink>
          <span style={{ display: "block", marginTop: 8 }}>
            <TextLink href="/terms-of-services">Terms</TextLink> · <TextLink href="/privacy-policy">Privacy policy</TextLink>
          </span>
        </>
      }
    >
      <Methods<Method>
        label="Sign in with"
        value={method}
        onChange={(m) => {
          setMethod(m)
          setError(null)
        }}
        options={[
          { id: "password", label: "Password", icon: Key01Icon },
          { id: "fingerprint", label: "Fingerprint", icon: FingerPrintIcon },
          { id: "face", label: "Face", icon: FaceIdIcon },
          { id: "authenticator", label: "Authenticator", icon: SecurityCheckIcon },
        ]}
      />
      <form onSubmit={submit} noValidate style={{ display: "contents" }}>
        {device ? (
          canPasskey ? (
            <Note>
              {method === "fingerprint"
                ? "Your device asks for your fingerprint, then signs you in. No name or password needed."
                : "Your device asks to see your face, then signs you in. No name or password needed."}
            </Note>
          ) : (
            <Note>This browser can't use fingerprint or face sign-in. Use another way, or open Kaaru in a current browser.</Note>
          )
        ) : (
          <>
            <Field
              label="Email, phone, username or account ID"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              autoComplete="username webauthn"
              autoCapitalize="none"
              spellCheck={false}
              required
            />
            {method === "password" ? (
              <Field
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                side={
                  <TextLink href="/reset" small>
                    Forgot it?
                  </TextLink>
                }
              />
            ) : (
              <Field
                label="Code from your authenticator app"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^\d\s]/g, "").slice(0, 7))}
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="123 456"
                required
              />
            )}
          </>
        )}
        <FormError>{error}</FormError>
        <Button type="submit" busy={busy} disabled={device && !canPasskey} icon={method === "fingerprint" ? FingerPrintIcon : method === "face" ? FaceIdIcon : undefined} data-sound="button">
          {device ? `Sign in with ${method === "face" ? "face" : "fingerprint"}` : "Sign in"}
        </Button>
      </form>
      <ProviderButtons next={next} providers={providers} />
    </AuthFrame>
  )
}
