"use client"

import { useEffect, useState } from "react"
import { startRegistration } from "@simplewebauthn/browser"
import { signIn } from "next-auth/react"
import type { CountryCode } from "libphonenumber-js"

import { confirmAction } from "@/components/confirm"
import { toast } from "@/components/toast"
import {
  addPasskeyFinish,
  addPasskeyOptions,
  confirmAuthenticator,
  removeAuthenticator,
  removePasskey,
  removePassword,
  setEmail,
  setPassword,
  setPhone,
  startAuthenticator,
  startLink,
  unlink,
} from "@/lib/actions/account"
import { OAUTH, OAUTH_NAME, type OAuthId } from "@/lib/oauth-providers"
import { refreshAccount, type Me } from "@/lib/account"
import { ANY_UNLOCK, deviceUnlock, forgetPasskeys, rememberPasskey, type Unlock } from "@/lib/device-passkey"
import { Field, FormError, guessCountry, Note, PhoneField } from "./form"
import { Row, Section, SmallButton } from "./settings-ui"
import { passkeyError, passkeysWork } from "./shared"
import { TotpSetup } from "./totp-setup"

type Open = null | "email" | "phone" | "password" | "authenticator"

const when = (t: number) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(t)

export function MethodsSection({ me, taken, providers }: { me: Me; taken?: OAuthId; providers: OAuthId[] }) {
  const [open, setOpen] = useState<Open>(null)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<Record<string, string>>({})
  const [email, setEmailValue] = useState(me.email ?? "")
  const [phone, setPhoneValue] = useState(me.phone ?? "")
  const [country, setCountry] = useState<CountryCode>("US")
  const [current, setCurrent] = useState("")
  const [next, setNext] = useState("")
  const [totp, setTotp] = useState<{ qr: string; key: string } | null>(null)
  const [code, setCode] = useState("")
  const [canPasskey, setCanPasskey] = useState(true)
  const [unlock, setUnlock] = useState<Unlock>(ANY_UNLOCK)

  useEffect(() => {
    setCountry(guessCountry())
    setCanPasskey(passkeysWork())
    setUnlock(deviceUnlock())
  }, [])
  useEffect(() => {
    if (!taken) return
    toast(`That ${OAUTH_NAME[taken]} account already belongs to another Kaaru account.`, "error")
    // Said once; a refresh shouldn't say it again.
    history.replaceState(null, "", `${location.pathname}#methods`)
  }, [taken])

  const toggle = (o: Open) => {
    setError({})
    setOpen((x) => (x === o ? null : o))
  }

  const done = async (message: string) => {
    setBusy(null)
    setError({})
    setOpen(null)
    await refreshAccount()
    toast(message)
  }

  const fail = (r: { error: string; field?: string }) => {
    setBusy(null)
    setError({ [r.field ?? "form"]: r.error })
  }

  const saveEmail = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy("email")
    const r = await setEmail(email)
    if (r.ok) await done(email.trim() ? "Email saved" : "Email removed")
    else fail(r)
  }
  const savePhone = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy("phone")
    const r = await setPhone(phone, country)
    if (r.ok) await done(phone.trim() ? "Phone number saved" : "Phone number removed")
    else fail(r)
  }
  const savePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy("password")
    const r = await setPassword({ current, next })
    if (r.ok) {
      setCurrent("")
      setNext("")
      await done(me.hasPassword ? "Password changed" : "Password set")
    } else fail(r)
  }

  const addPasskey = async () => {
    const label = unlock.label
    setError({})
    setBusy("passkey")
    try {
      const o = await addPasskeyOptions()
      if (!o.ok) return fail(o)
      const response = await startRegistration({ optionsJSON: o.options })
      const r = await addPasskeyFinish(response, label)
      if (r.ok) {
        rememberPasskey(response.id)
        await done(`${label} added`)
      }
      else fail(r)
    } catch (e) {
      fail({ error: passkeyError(e), field: "passkey" })
    }
  }

  const dropPasskey = async (id: string, label: string) => {
    const yes = await confirmAction({ title: `Remove ${label}?`, body: "This device won't sign you in with it any more. You can add it again later.", confirm: "Remove" })
    if (!yes) return
    const r = await removePasskey(id)
    if (r.ok) {
      forgetPasskeys([id])
      await done(`${label} removed`)
    }
    else toast(r.error, "error")
  }

  const setupAuthenticator = async () => {
    if (open === "authenticator") return toggle(null)
    setBusy("authenticator")
    const r = await startAuthenticator()
    setBusy(null)
    if (!r.ok) return toast(r.error, "error")
    setTotp({ qr: r.qr, key: r.key })
    setCode("")
    setError({})
    setOpen("authenticator")
  }
  const finishAuthenticator = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy("authenticator")
    const r = await confirmAuthenticator(code)
    if (r.ok) {
      setTotp(null)
      await done(me.totpEnabled ? "Authenticator reset" : "Authenticator set up")
    } else fail(r)
  }

  const ask = async (title: string, body: string, confirm: string, run: () => Promise<{ ok: boolean; error?: string }>, message: string) => {
    if (!(await confirmAction({ title, body, confirm }))) return
    const r = await run()
    if (r.ok) await done(message)
    else toast(r.error ?? "That didn't work.", "error")
  }

  const link = async (provider: OAuthId) => {
    setBusy(provider)
    const r = await startLink(provider)
    if (!r.ok) return fail(r)
    await signIn(provider, { redirectTo: "/account#methods" })
  }

  return (
    <Section id="methods" title="Sign-in methods" subtitle="Every way you can get into your account. Keep at least two, so losing one never locks you out.">
      <Row title="Account ID" value={<span style={{ fontFamily: "var(--font-geist-mono), ui-monospace, monospace" }}>{me.handle}</span>} actions={<SmallButton onClick={() => navigator.clipboard?.writeText(me.handle).then(() => toast("Account ID copied"))}>Copy</SmallButton>} />

      <Row title="Email" value={me.email ?? "Not added"} actions={<SmallButton onClick={() => toggle("email")} aria-expanded={open === "email"}>{me.email ? "Change" : "Add"}</SmallButton>}>
        {open === "email" ? (
          <form onSubmit={saveEmail} noValidate style={{ display: "contents" }}>
            <Field label="Email" type="email" value={email} onChange={(e) => setEmailValue(e.target.value)} autoComplete="email" autoCapitalize="none" error={error.email} hint={me.email ? "Leave it empty to remove it." : undefined} autoFocus />
            <FormError>{error.form}</FormError>
            <div>
              <SmallButton kind="primary" type="submit" disabled={busy === "email"}>
                Save email
              </SmallButton>
            </div>
          </form>
        ) : null}
      </Row>

      <Row title="Phone" value={me.phone ?? "Not added"} actions={<SmallButton onClick={() => toggle("phone")} aria-expanded={open === "phone"}>{me.phone ? "Change" : "Add"}</SmallButton>}>
        {open === "phone" ? (
          <form onSubmit={savePhone} noValidate style={{ display: "contents" }}>
            <PhoneField country={country} onCountry={setCountry} value={phone} onChange={setPhoneValue} error={error.phone} />
            <FormError>{error.form}</FormError>
            <div>
              <SmallButton kind="primary" type="submit" disabled={busy === "phone"}>
                Save number
              </SmallButton>
            </div>
          </form>
        ) : null}
      </Row>

      <Row
        title="Password"
        value={me.hasPassword ? "Set. Signs in with your email or phone." : me.email || me.phone ? "Not set" : "Add an email or phone first."}
        actions={
          <>
            {me.hasPassword ? (
              <SmallButton kind="plain" onClick={() => ask("Remove your password?", "You'll sign in with your other methods instead.", "Remove password", removePassword, "Password removed")}>
                Remove
              </SmallButton>
            ) : null}
            <SmallButton onClick={() => toggle("password")} aria-expanded={open === "password"} disabled={!me.email && !me.phone}>
              {me.hasPassword ? "Change" : "Set"}
            </SmallButton>
          </>
        }
      >
        {open === "password" ? (
          <form onSubmit={savePassword} noValidate style={{ display: "contents" }}>
            {me.hasPassword ? <Field label="Current password" type="password" value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" error={error.current} autoFocus /> : null}
            <Field label="New password" type="password" value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" hint="At least 8 characters." error={error.next} autoFocus={!me.hasPassword} />
            <FormError>{error.form}</FormError>
            <div>
              <SmallButton kind="primary" type="submit" disabled={busy === "password"}>
                {me.hasPassword ? "Change password" : "Set password"}
              </SmallButton>
            </div>
          </form>
        ) : null}
      </Row>

      <Row
        title="Fingerprint and face"
        value={
          me.passkeys.length
            ? `${me.passkeys.length} added. Your fingerprint or face never leaves your device.`
            : `Sign in with ${unlock.label} on this device, and reset your password without a code. Your device picks face or fingerprint.`
        }
        actions={
          canPasskey ? (
            <SmallButton onClick={addPasskey} disabled={!!busy}>
              Add {unlock.label}
            </SmallButton>
          ) : null
        }
      >
        {!canPasskey ? <Note>This browser can&apos;t add {unlock.label}.</Note> : null}
        {error.passkey ? <FormError>{error.passkey}</FormError> : null}
        {me.passkeys.map((k) => (
          <div key={k.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <span style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
              <span style={{ fontSize: 14, fontWeight: 500 }}>{k.label}</span>
              <span style={{ fontSize: 13, color: "var(--k-muted)" }}>
                Added {when(k.createdAt)}
                {k.lastUsedAt ? ` · last used ${when(k.lastUsedAt)}` : ""}
              </span>
            </span>
            <SmallButton kind="plain" onClick={() => dropPasskey(k.id, k.label)}>
              Remove
            </SmallButton>
          </div>
        ))}
      </Row>

      <Row
        title="Authenticator app"
        value={me.totpEnabled ? "On. Sign in or reset your password with a 6-digit code." : "Off"}
        actions={
          <>
            {me.totpEnabled ? (
              <SmallButton kind="plain" onClick={() => ask("Turn off the authenticator?", "Its codes stop working for Kaaru.", "Turn off", removeAuthenticator, "Authenticator turned off")}>
                Turn off
              </SmallButton>
            ) : null}
            <SmallButton onClick={setupAuthenticator} aria-expanded={open === "authenticator"} disabled={busy === "authenticator"}>
              {open === "authenticator" ? "Cancel" : me.totpEnabled ? "Reset" : "Set up"}
            </SmallButton>
          </>
        }
      >
        {open === "authenticator" && totp ? (
          <form onSubmit={finishAuthenticator} noValidate style={{ display: "contents" }}>
            <TotpSetup qr={totp.qr} secret={totp.key} />
            {me.totpEnabled ? <Note>Your old codes keep working until this one is confirmed.</Note> : null}
            <Field
              label="Enter the 6-digit code it shows"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/[^\d\s]/g, "").slice(0, 7))}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123 456"
              error={error.code}
              autoFocus
            />
            <FormError>{error.form}</FormError>
            <div>
              <SmallButton kind="primary" type="submit" disabled={busy === "authenticator"}>
                Confirm
              </SmallButton>
            </div>
          </form>
        ) : null}
      </Row>

      {OAUTH.filter((p) => providers.includes(p) || me.linked[p] !== undefined).map((p) => {
        const name = OAUTH_NAME[p]
        const label = me.linked[p]
        const linked = label !== undefined
        const value = linked
          ? `Linked${label ? ` as ${label}` : ""}.${p === "github" ? " Your Kaaru requests and submissions show on your profile." : ""}`
          : p === "github"
            ? "Link it to sign in with GitHub and show what you requested or submitted."
            : `Link it to sign in with your ${name} account.`
        const after = p === "github" ? "You won't sign in with GitHub, and your profile stops showing your requests." : `You won't be able to sign in with ${name} until you link it again.`
        return (
          <Row
            key={p}
            title={name}
            value={value}
            actions={
              linked ? (
                <SmallButton kind="plain" onClick={() => ask(`Unlink ${name}?`, after, "Unlink", () => unlink(p), `${name} unlinked`)}>
                  Unlink
                </SmallButton>
              ) : (
                <SmallButton onClick={() => link(p)} disabled={busy === p}>
                  Link {name}
                </SmallButton>
              )
            }
          />
        )
      })}
    </Section>
  )
}
