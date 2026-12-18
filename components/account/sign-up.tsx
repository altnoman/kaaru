"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { startRegistration } from "@simplewebauthn/browser"
import type { CountryCode } from "libphonenumber-js"
import { FaceIdIcon, FingerPrintIcon, Mail01Icon, SecurityCheckIcon, SmartPhone01Icon } from "@hugeicons/core-free-icons"

import {
  authenticatorSignUpFinish,
  authenticatorSignUpStart,
  passkeySignUpFinish,
  passkeySignUpOptions,
  signUpWithPassword,
} from "@/lib/actions/auth"
import { useAccount } from "@/lib/account"
import { AccountId } from "./account-id"
import { AuthFrame, Button, Field, FormError, guessCountry, Methods, Note, PhoneField, TextLink } from "./form"
import type { OAuthId } from "@/lib/oauth-providers"
import { ProviderButtons } from "./provider-buttons"
import { credentialSignIn, passkeyError, passkeysWork, safeNext } from "./shared"
import { TotpSetup } from "./totp-setup"

type Method = "email" | "phone" | "fingerprint" | "face" | "authenticator"
type Errors = Partial<Record<"firstName" | "lastName" | "email" | "phone" | "password" | "code" | "form", string>>

export function SignUp({ next: rawNext, providers, art }: { next?: string; providers: OAuthId[]; art?: React.ReactNode }) {
  const next = safeNext(rawNext)
  const router = useRouter()
  const me = useAccount()
  const [method, setMethod] = useState<Method>("email")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [country, setCountry] = useState<CountryCode>("US")
  const [password, setPassword] = useState("")
  const [code, setCode] = useState("")
  const [totp, setTotp] = useState<{ qr: string; key: string } | null>(null)
  const [handle, setHandle] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [canPasskey, setCanPasskey] = useState(true)

  useEffect(() => {
    setCountry(guessCountry())
    setCanPasskey(passkeysWork())
  }, [])
  // Signed in already (and not on the account ID screen): nothing to do here.
  useEffect(() => {
    if (me && !handle) router.replace(next)
  }, [me, handle, next, router])

  const fail = (field: keyof Errors | undefined, error: string) => {
    setBusy(false)
    setErrors({ [field ?? "form"]: error })
  }

  const names = () => {
    const e: Errors = {}
    if (!firstName.trim()) e.firstName = "Add your first name."
    if (!lastName.trim()) e.lastName = "Add your last name."
    setErrors(e)
    return !e.firstName && !e.lastName
  }

  const enter = async (ticket: string) => {
    const e = await credentialSignIn("ticket", { ticket })
    if (e) return fail("form", "Your account is ready, but signing in didn't work. Sign in now.")
    return true
  }

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault()
    if (!names()) return
    setBusy(true)
    if (method === "email" || method === "phone") {
      const r = await signUpWithPassword({ firstName, lastName, via: method, email, phone, country, password })
      if (!r.ok) return fail(r.field as keyof Errors, r.error)
      if (await enter(r.ticket)) router.replace(next)
      return
    }
    if (method === "fingerprint" || method === "face") {
      try {
        const o = await passkeySignUpOptions({ firstName, lastName })
        if (!o.ok) return fail(o.field as keyof Errors, o.error)
        const response = await startRegistration({ optionsJSON: o.options })
        const r = await passkeySignUpFinish(response, method === "face" ? "Face" : "Fingerprint")
        if (!r.ok) return fail("form", r.error)
        if (await enter(r.ticket)) {
          setBusy(false)
          setHandle(r.handle)
        }
      } catch (e) {
        fail("form", passkeyError(e))
      }
      return
    }
    // Authenticator: first show the key, then take the first code.
    if (!totp) {
      const r = await authenticatorSignUpStart({ firstName, lastName })
      setBusy(false)
      if (!r.ok) return fail(r.field as keyof Errors, r.error)
      setTotp({ qr: r.qr, key: r.key })
      return
    }
    const r = await authenticatorSignUpFinish(code)
    if (!r.ok) return fail(r.field as keyof Errors, r.error)
    if (await enter(r.ticket)) {
      setBusy(false)
      setHandle(r.handle)
    }
  }

  if (handle) {
    return (
      <AuthFrame art={art} title="You're in" subtitle="Your account is ready.">
        <AccountId handle={handle} onDone={() => router.replace(next === "/" ? "/account" : next)} />
      </AuthFrame>
    )
  }

  const device = method === "fingerprint" || method === "face"
  const cta = device ? `Sign up with ${method === "face" ? "face" : "fingerprint"}` : method === "authenticator" ? (totp ? "Make my account" : "Set up authenticator") : "Make my account"

  return (
    <AuthFrame
      art={art}
      title="Make a Kaaru account"
      subtitle="Save parts into folders, keep your settings, and pick up on any device. Sign up one way now; add the others later."
      foot={
        <>
          Have an account? <TextLink href={`/sign-in${next !== "/" ? `?next=${encodeURIComponent(next)}` : ""}`}>Sign in</TextLink>
          <span style={{ display: "block", marginTop: 8 }}>
            By making an account you agree to the <TextLink href="/terms-of-services">terms of service</TextLink>. What it keeps is in the{" "}
            <TextLink href="/privacy-policy">privacy policy</TextLink>.
          </span>
        </>
      }
    >
      <form onSubmit={submit} noValidate style={{ display: "contents" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12 }}>
          <Field label="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" error={errors.firstName} required />
          <Field label="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" error={errors.lastName} required />
        </div>
        <Methods<Method>
          label="Sign up with"
          value={method}
          onChange={(m) => {
            setMethod(m)
            setErrors({})
            setTotp(null)
            setCode("")
          }}
          options={[
            { id: "email", label: "Email", icon: Mail01Icon },
            { id: "phone", label: "Phone", icon: SmartPhone01Icon },
            { id: "fingerprint", label: "Fingerprint", icon: FingerPrintIcon },
            { id: "face", label: "Face", icon: FaceIdIcon },
            { id: "authenticator", label: "Authenticator", icon: SecurityCheckIcon },
          ]}
        />
        {method === "email" ? (
          <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" autoCapitalize="none" spellCheck={false} error={errors.email} required />
        ) : null}
        {method === "phone" ? <PhoneField country={country} onCountry={setCountry} value={phone} onChange={setPhone} error={errors.phone} /> : null}
        {method === "email" || method === "phone" ? (
          <Field
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            error={errors.password}
            hint="At least 8 characters."
            required
          />
        ) : null}
        {device ? (
          canPasskey ? (
            <Note>
              {method === "fingerprint"
                ? "Your device saves a passkey for Kaaru, unlocked by your fingerprint. Nothing about your fingerprint leaves your device."
                : "Your device saves a passkey for Kaaru, unlocked by your face. Nothing about your face leaves your device."}
            </Note>
          ) : (
            <Note>This browser can't use fingerprint or face sign-in. Pick another way, or open Kaaru in a current browser.</Note>
          )
        ) : null}
        {method === "authenticator" ? (
          totp ? (
            <>
              <TotpSetup qr={totp.qr} secret={totp.key} />
              <Field
                label="Enter the 6-digit code it shows"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/[^\d\s]/g, "").slice(0, 7))}
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="123 456"
                error={errors.code}
                autoFocus
                required
              />
            </>
          ) : (
            <Note>Use an authenticator app on your phone. You'll scan a code, then sign in with your account ID and the app's codes.</Note>
          )
        ) : null}
        <FormError>{errors.form}</FormError>
        <Button type="submit" busy={busy} disabled={device && !canPasskey} icon={method === "fingerprint" ? FingerPrintIcon : method === "face" ? FaceIdIcon : undefined} data-sound="button">
          {cta}
        </Button>
      </form>
      <ProviderButtons next={next} providers={providers} />
    </AuthFrame>
  )
}
