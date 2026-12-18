"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { startAuthentication } from "@simplewebauthn/browser"
import { FingerPrintIcon, SecurityCheckIcon } from "@hugeicons/core-free-icons"

import { resetMethods, resetPasskeyOptions, resetSetPassword, resetWithAuthenticator, resetWithPasskey } from "@/lib/actions/auth"
import { AuthFrame, Button, Field, FormError, guessCountry, Note, Or } from "./form"
import { credentialSignIn, passkeyError, passkeysWork } from "./shared"

type Step = { at: "who" } | { at: "prove"; passkey: boolean; authenticator: boolean } | { at: "code" } | { at: "password" }

/** Reset a password with no codes sent anywhere: prove it's you with a passkey or the authenticator. */
export function Reset({ art }: { art?: React.ReactNode }) {
  const router = useRouter()
  const [step, setStep] = useState<Step>({ at: "who" })
  const [identifier, setIdentifier] = useState("")
  const [code, setCode] = useState("")
  const [password, setPassword] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<{ field?: string; text: string } | null>(null)
  const country = () => guessCountry()

  const find = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!identifier.trim()) return setError({ field: "identifier", text: "Enter your email, phone number, username or account ID." })
    setBusy(true)
    const r = await resetMethods({ identifier, country: country() })
    setBusy(false)
    if (!r.ok) return setError({ field: r.field, text: r.error })
    setStep({ at: "prove", passkey: r.passkey, authenticator: r.authenticator })
  }

  const withPasskey = async () => {
    setError(null)
    setBusy(true)
    try {
      const o = await resetPasskeyOptions({ identifier, country: country() })
      if (!o.ok) throw Object.assign(new Error(o.error), { plain: o.error })
      const response = await startAuthentication({ optionsJSON: o.options })
      const r = await resetWithPasskey(response)
      setBusy(false)
      if (!r.ok) return setError({ text: r.error })
      setStep({ at: "password" })
    } catch (e) {
      setBusy(false)
      setError({ text: (e as { plain?: string }).plain ?? passkeyError(e) })
    }
  }

  const withCode = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const r = await resetWithAuthenticator({ identifier, country: country(), code })
    setBusy(false)
    if (!r.ok) return setError({ field: r.field, text: r.error })
    setStep({ at: "password" })
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const r = await resetSetPassword(password)
    if (!r.ok) {
      setBusy(false)
      return setError({ field: r.field, text: r.error })
    }
    const failed = await credentialSignIn("ticket", { ticket: r.ticket })
    setBusy(false)
    if (failed) return router.replace("/sign-in")
    router.replace("/account")
  }

  const fieldError = (f: string) => (error?.field === f ? error.text : null)
  const formError = error && !error.field ? error.text : null

  return (
    <AuthFrame
      art={art}
      title={step.at === "password" ? "Set a new password" : "Reset your password"}
      subtitle={
        step.at === "who"
          ? "No codes by text or email: you prove it's you with your fingerprint, face or authenticator app."
          : step.at === "password"
            ? "That's you. Pick a new password; you'll be signed in right after."
            : "Prove it's you."
      }
      foot={
        <>
          Remembered it? <Link href="/sign-in">Sign in</Link>
        </>
      }
    >
      {step.at === "who" ? (
        <form onSubmit={find} noValidate style={{ display: "contents" }}>
          <Field
            label="Email, phone, username or account ID"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            error={fieldError("identifier")}
            required
            autoFocus
          />
          <FormError>{formError}</FormError>
          <Button type="submit" busy={busy} data-sound="button">
            Continue
          </Button>
        </form>
      ) : null}

      {step.at === "prove" ? (
        !step.passkey && !step.authenticator ? (
          <Note>
            This account has no fingerprint, face or authenticator to prove it&apos;s you, so its password can&apos;t be reset here. If you
            signed up with GitHub, sign in with GitHub. Once you&apos;re in, add a passkey or an authenticator under Account so this never
            locks you out.
          </Note>
        ) : (
          <>
            {step.passkey ? (
              passkeysWork() ? (
                <Button onClick={withPasskey} busy={busy} icon={FingerPrintIcon} data-sound="button">
                  Use fingerprint or face
                </Button>
              ) : (
                <Note>This browser can&apos;t use fingerprint or face. Open Kaaru on the device you added them on.</Note>
              )
            ) : null}
            {step.passkey && step.authenticator ? <Or /> : null}
            {step.authenticator ? (
              <Button kind={step.passkey ? "quiet" : "primary"} icon={SecurityCheckIcon} onClick={() => setStep({ at: "code" })} data-sound="button">
                Use authenticator code
              </Button>
            ) : null}
            <FormError>{formError}</FormError>
          </>
        )
      ) : null}

      {step.at === "code" ? (
        <form onSubmit={withCode} noValidate style={{ display: "contents" }}>
          <Field
            label="Code from your authenticator app"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/[^\d\s]/g, "").slice(0, 7))}
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="123 456"
            error={fieldError("code")}
            autoFocus
            required
          />
          <FormError>{formError}</FormError>
          <Button type="submit" busy={busy} data-sound="button">
            Continue
          </Button>
        </form>
      ) : null}

      {step.at === "password" ? (
        <form onSubmit={save} noValidate style={{ display: "contents" }}>
          <Field
            label="New password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            hint="At least 8 characters."
            error={fieldError("password")}
            autoFocus
            required
          />
          <FormError>{formError}</FormError>
          <Button type="submit" busy={busy} data-sound="button">
            Save and sign in
          </Button>
        </form>
      ) : null}
    </AuthFrame>
  )
}
