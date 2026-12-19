"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import type { CountryCode } from "libphonenumber-js"
import { Mail01Icon, SmartPhone01Icon } from "@hugeicons/core-free-icons"

import { signUpWithPassword } from "@/lib/actions/auth"
import { useAccount } from "@/lib/account"
import { AuthFrame, Button, Field, FormError, guessCountry, Methods, PhoneField, TextLink } from "./form"
import type { OAuthId } from "@/lib/oauth-providers"
import { ProviderButtons } from "./provider-buttons"
import { credentialSignIn, safeNext } from "./shared"

// Sign-up asks for something that tells people apart: an email, a phone or a linked service.
// A passkey or an authenticator alone can't, so each one made a new account; they're added
// from the account page and used to sign in.
type Method = "email" | "phone"
type Errors = Partial<Record<"firstName" | "lastName" | "email" | "phone" | "password" | "form", string>>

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
  const [busy, setBusy] = useState(false)
  const [errors, setErrors] = useState<Errors>({})

  useEffect(() => setCountry(guessCountry()), [])
  // Signed in already: nothing to do here.
  useEffect(() => {
    if (me) router.replace(next)
  }, [me, next, router])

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
    const r = await signUpWithPassword({ firstName, lastName, via: method, email, phone, country, password })
    if (!r.ok) return fail(r.field as keyof Errors, r.error)
    if (await enter(r.ticket)) router.replace(next)
  }

  return (
    <AuthFrame
      art={art}
      title="Make a Kaaru account"
      subtitle="Save parts into folders, keep your settings, and pick up on any device. Add your fingerprint, face or an authenticator later."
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
          }}
          options={[
            { id: "email", label: "Email", icon: Mail01Icon },
            { id: "phone", label: "Phone", icon: SmartPhone01Icon },
          ]}
        />
        {method === "email" ? (
          <Field label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" autoCapitalize="none" spellCheck={false} error={errors.email} required />
        ) : null}
        {method === "phone" ? <PhoneField country={country} onCountry={setCountry} value={phone} onChange={setPhone} error={errors.phone} /> : null}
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
        <FormError>{errors.form}</FormError>
        <Button type="submit" busy={busy} data-sound="button">
          Make my account
        </Button>
      </form>
      <ProviderButtons next={next} providers={providers} />
    </AuthFrame>
  )
}
