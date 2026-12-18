"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import * as stylex from "@stylexjs/stylex"

import { AvatarEditor } from "@/components/avatar-editor"
import { Sheet } from "@/components/sheet"
import { toast } from "@/components/toast"
import { saveAvatar, setProfile, updateName, usernameFree } from "@/lib/actions/account"
import { refreshAccount, type Me } from "@/lib/account"
import { normalizeAvatar, type AvatarSpec } from "@/lib/avatar"
import { joinedDate } from "@/lib/joined"
import { Button, Field, FormError } from "./form"
import { MeAvatar } from "./me-avatar"
import { Row, Section, SmallButton, Switch } from "./settings-ui"

export function ProfileSection({ me }: { me: Me }) {
  const [firstName, setFirstName] = useState(me.firstName)
  const [lastName, setLastName] = useState(me.lastName)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [editing, setEditing] = useState(false)
  const start = useMemo(() => normalizeAvatar(me.avatar, me.id), [me.avatar, me.id])
  const [draft, setDraft] = useState<AvatarSpec>(start)
  const changed = firstName.trim() !== me.firstName || lastName.trim() !== me.lastName

  const saveName = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const r = await updateName({ firstName, lastName })
    setBusy(false)
    if (!r.ok) return setErrors({ [r.field ?? "form"]: r.error })
    setErrors({})
    await refreshAccount()
    toast("Name saved")
  }

  const saveFace = async () => {
    const r = await saveAvatar(draft)
    if (!r.ok) return toast(r.error, "error")
    await refreshAccount()
    setEditing(false)
    toast("Avatar saved")
  }

  return (
    <Section id="profile" title="Profile" subtitle="Your name and avatar. Kaaru has no photo uploads: build an avatar in your own style instead.">
      <div {...stylex.props(st.top)}>
        <MeAvatar me={me} size={88} label={`${me.firstName} ${me.lastName}`} />
        <div {...stylex.props(st.topText)}>
          <SmallButton
            onClick={() => {
              setDraft(start)
              setEditing(true)
            }}
          >
            Edit avatar
          </SmallButton>
        </div>
      </div>
      <form onSubmit={saveName} noValidate {...stylex.props(st.form)}>
        <div {...stylex.props(st.names)}>
          <Field label="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} autoComplete="given-name" error={errors.firstName} />
          <Field label="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} autoComplete="family-name" error={errors.lastName} />
        </div>
        <FormError>{errors.form}</FormError>
        <div>
          <Button type="submit" full={false} busy={busy} disabled={!changed} data-sound="button">
            Save name
          </Button>
        </div>
      </form>
      <Sheet open={editing} onClose={() => setEditing(false)} title="Your avatar" contentScrolls>
        <div {...stylex.props(st.editor)}>
          <AvatarEditor value={draft} onChange={setDraft} />
          <div {...stylex.props(st.editorActions)}>
            <Button kind="quiet" full={false} onClick={() => setEditing(false)} data-sound="button">
              Cancel
            </Button>
            <Button full={false} onClick={saveFace} data-sound="button">
              Save avatar
            </Button>
          </div>
        </div>
      </Sheet>
      <Row
        title="Joined"
        value={
          <>
            <time dateTime={new Date(me.createdAt).toISOString()}>{joinedDate(me.createdAt)}</time>. Always shown on your public profile.
          </>
        }
      />
    </Section>
  )
}

export function PublicSection({ me }: { me: Me }) {
  const [username, setUsername] = useState(me.username ?? "")
  const [isPublic, setIsPublic] = useState(me.isPublic)
  const [check, setCheck] = useState<{ ok: boolean; error?: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const clean = username.trim().toLowerCase().replace(/^@/, "")
  const changed = clean !== (me.username ?? "") || isPublic !== me.isPublic

  // Live check while typing, a beat after the last key.
  useEffect(() => {
    if (!clean || clean === me.username) return setCheck(null)
    const t = setTimeout(() => usernameFree(clean).then(setCheck), 350)
    return () => clearTimeout(t)
  }, [clean, me.username])

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const r = await setProfile({ username: clean, isPublic })
    setBusy(false)
    if (!r.ok) return setError(r.error)
    setError(null)
    await refreshAccount()
    toast(isPublic ? "Your profile is public" : "Your profile is private")
  }

  return (
    <Section
      id="public"
      title="Public profile"
      subtitle="Private by default. Made public, it shows your avatar, name, and the components you requested or submitted on GitHub."
    >
      <form onSubmit={save} noValidate {...stylex.props(st.form)}>
        <Switch label="Public profile" hint={isPublic ? "Anyone with the link can see it." : "Only you can see your account."} checked={isPublic} onChange={setIsPublic} />
        <Field
          label="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          autoCapitalize="none"
          spellCheck={false}
          autoComplete="username"
          placeholder="yourname"
          error={error ?? (check && !check.ok ? check.error : null)}
          hint={check?.ok ? "That one's free." : isPublic ? "Needed for a public profile: 3 to 24 letters, numbers, dots or dashes." : "Optional while private."}
        />
        <div {...stylex.props(st.inline)}>
          <Button type="submit" full={false} busy={busy} disabled={!changed} data-sound="button">
            Save
          </Button>
          {me.isPublic && me.username ? (
            <Link href={`/u/${me.username}`} data-sound="link" {...stylex.props(st.link)}>
              View your profile
            </Link>
          ) : null}
        </div>
      </form>
      <Row title="Shown on the profile" value="Avatar, name, username, the date you joined, and your GitHub requests and submissions to Kaaru. Never your email, phone, saved parts or activity." />
    </Section>
  )
}

const st = stylex.create({
  top: { display: "flex", alignItems: "center", gap: 20 },
  topText: { display: "flex", flexDirection: "column", gap: 8 },
  form: { display: "flex", flexDirection: "column", gap: 16, maxWidth: 520 },
  names: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12 },
  inline: { display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" },
  link: { fontSize: 14, color: "var(--k-text)", textDecoration: "underline", textDecorationColor: "var(--k-line-strong)", textUnderlineOffset: 3, overflowWrap: "anywhere" },
  editor: { display: "flex", flexDirection: "column", gap: 20, paddingBottom: 8 },
  editorActions: { display: "flex", justifyContent: "flex-end", gap: 8 },
})
