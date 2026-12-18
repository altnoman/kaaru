"use client"

import { useCallback, useEffect, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { OAUTH_NAME, type OAuthId } from "@/lib/oauth-providers"

import { confirmAction } from "@/components/confirm"
import { toast } from "@/components/toast"
import { Section, SmallButton } from "./settings-ui"

type Item = { id: number; kind: string; detail: Record<string, unknown>; at: number }

const METHOD: Record<string, string> = { password: "password", passkey: "fingerprint or face", authenticator: "authenticator code", ...OAUTH_NAME, email: "email", phone: "phone" }
const str = (v: unknown) => (typeof v === "string" ? v : "")

/** Plain words for each kind of event. */
function describe(i: Item): string {
  const d = i.detail
  switch (i.kind) {
    case "signed-up":
      return `Made the account with ${METHOD[str(d.method)] ?? "a sign-in method"}`
    case "signed-in":
      return `Signed in with ${METHOD[str(d.method)] ?? "a sign-in method"}`
    case "signed-out":
      return "Signed out"
    case "sign-in-failed":
      return `A sign-in with ${METHOD[str(d.method)] ?? "a sign-in method"} failed`
    case "password-changed":
      return d.removed ? "Removed the password" : "Changed the password"
    case "password-reset":
      return "Reset the password"
    case "passkey-added":
      return `Added ${str(d.label).toLowerCase() || "a passkey"} sign-in`
    case "passkey-removed":
      return `Removed ${str(d.label).toLowerCase() || "a passkey"} sign-in`
    case "authenticator-set":
      return d.replaced ? "Reset the authenticator app" : "Set up the authenticator app"
    case "authenticator-removed":
      return "Turned off the authenticator app"
    case "github-linked":
      return `Linked GitHub${d.login ? ` as @${str(d.login)}` : ""}`
    case "github-unlinked":
      return "Unlinked GitHub"
    case "account-linked":
      return `Linked ${OAUTH_NAME[d.provider as OAuthId] ?? "an account"}${d.label ? ` (${str(d.label)})` : ""}`
    case "account-unlinked":
      return `Unlinked ${OAUTH_NAME[d.provider as OAuthId] ?? "an account"}`
    case "profile-changed":
      return d.what === "profile" ? (d.public ? "Made the profile public" : "Made the profile private") : `Changed the ${str(d.what) || "profile"}`
    case "avatar-changed":
      return "Changed the avatar"
    case "settings-changed":
      return `Changed ${Object.keys(d).map((k) => ({ theme: "the theme", sounds: "sounds", clickSounds: "click sounds", notifySound: "the notification sound", notifications: "notifications" })[k] ?? k).join(", ")}`
    case "saved":
      return `Saved ${str(d.id)}`
    case "unsaved":
      return `Removed ${str(d.id)} from saved`
    case "folder":
      return `${str(d.action) || "Changed"} folder ${str(d.name)}`.trim()
    case "viewed":
      return `Opened ${str(d.path)}`
    case "searched":
      return `Searched for "${str(d.q)}"`
    case "image-searched":
      return `Searched by image${d.found ? `: found ${str(d.found)}` : ""}`
    case "requested":
      return `Requested ${str(d.what) || "a component"} on GitHub`
    case "copied":
      return `Copied ${str(d.what) || "code"}`
    case "notifications":
      return d.on ? "Turned on notifications" : "Turned off notifications"
    default:
      return i.kind
  }
}

const time = (t: number) => {
  const mins = Math.round((Date.now() - t) / 60000)
  const rtf = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" })
  if (mins < 1) return "Just now"
  if (mins < 60) return rtf.format(-mins, "minute")
  if (mins < 60 * 24) return rtf.format(-Math.round(mins / 60), "hour")
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(t)
}

export function ActivitySection() {
  const [items, setItems] = useState<Item[] | null>(null)
  const [more, setMore] = useState(false)
  const [loading, setLoading] = useState(false)

  const load = useCallback(async (before?: number) => {
    setLoading(true)
    const r = await fetch(`/api/me/activity${before ? `?before=${before}` : ""}`, { cache: "no-store" }).catch(() => null)
    setLoading(false)
    if (!r?.ok) return toast("Couldn't load your activity. Try again.", "error")
    const data = (await r.json()) as { items: Item[]; more: boolean }
    setItems((x) => (before && x ? [...x, ...data.items] : data.items))
    setMore(data.more)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const clear = async () => {
    const yes = await confirmAction({ title: "Clear your activity?", body: "Everything in the log goes, for good. New activity starts a fresh log.", confirm: "Clear activity" })
    if (!yes) return
    const r = await fetch("/api/me/activity", { method: "DELETE" }).catch(() => null)
    if (!r?.ok) return toast("Couldn't clear it. Try again.", "error")
    setItems([])
    setMore(false)
    toast("Activity cleared")
  }

  return (
    <Section
      id="activity"
      title="Activity"
      subtitle="What happened in your account and where: sign-ins, changes, saves, searches and requests. Only you can see it."
      side={items?.length ? <SmallButton kind="plain" onClick={clear}>Clear activity</SmallButton> : null}
    >
      {items === null ? (
        <p {...stylex.props(st.empty)}>Loading…</p>
      ) : items.length === 0 ? (
        <p {...stylex.props(st.empty)}>Nothing yet. Your sign-ins, changes and searches show up here.</p>
      ) : (
        <ol {...stylex.props(st.list)}>
          {items.map((i) => (
            <li key={i.id} {...stylex.props(st.item)}>
              <span {...stylex.props(st.what)}>{describe(i)}</span>
              <time dateTime={new Date(i.at).toISOString()} {...stylex.props(st.when)}>
                {time(i.at)}
              </time>
            </li>
          ))}
        </ol>
      )}
      {more ? (
        <div style={{ marginTop: 12 }}>
          <SmallButton onClick={() => items && load(items.at(-1)?.id)} disabled={loading}>
            {loading ? "Loading…" : "Show older"}
          </SmallButton>
        </div>
      ) : null}
    </Section>
  )
}

const st = stylex.create({
  empty: { margin: 0, paddingBlock: 12, fontSize: 14, color: "var(--k-muted)" },
  list: { listStyle: "none", margin: 0, padding: 0 },
  item: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 16,
    paddingBlock: 12,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "var(--k-line)",
  },
  what: { fontSize: 14, lineHeight: "20px", minWidth: 0, overflowWrap: "anywhere" },
  when: { flexShrink: 0, fontSize: 13, color: "var(--k-muted)", fontVariantNumeric: "tabular-nums" },
})
