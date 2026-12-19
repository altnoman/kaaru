"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { signOut } from "next-auth/react"
import * as stylex from "@stylexjs/stylex"
import type { OAuthId } from "@/lib/oauth-providers"

import { confirmAction } from "@/components/confirm"
import { forgetPasskeys } from "@/lib/device-passkey"
import { PageHead } from "@/components/page-head"
import { toast } from "@/components/toast"
import { deleteAccount } from "@/lib/actions/account"
import { displayName, refreshAccount, signInHref, useAccount } from "@/lib/account"
import { ActivitySection } from "./activity-section"
import { MethodsSection } from "./methods-section"
import { PrefsSection } from "./prefs-section"
import { ProfileSection, PublicSection } from "./profile-section"
import { Row, Section, SmallButton } from "./settings-ui"

const PHONE = "@media (max-width: 639px)"

export function AccountPage({ taken, providers }: { taken?: OAuthId; providers: OAuthId[] }) {
  const me = useAccount()
  const router = useRouter()

  useEffect(() => {
    if (me === null) router.replace(signInHref("/account"))
  }, [me, router])

  // The sections draw once the account arrives, after the browser looked for #activity and the
  // like; jump there now. Also when the menu's Activity link is used on this page.
  const ready = !!me
  useEffect(() => {
    if (!ready) return
    const jump = () => location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ block: "start" })
    jump()
    window.addEventListener("hashchange", jump)
    return () => window.removeEventListener("hashchange", jump)
  }, [ready])

  if (!me) return <p {...stylex.props(st.loading)}>Loading your account…</p>

  const remove = async () => {
    const yes = await confirmAction({
      title: "Delete your account?",
      body: "Your profile, saved parts, folders, sign-in methods and activity are deleted for good. This can't be undone.",
      confirm: "Delete account",
    })
    if (!yes) return
    const ids = me?.passkeys.map((k) => k.id) ?? []
    const r = await deleteAccount()
    // The device keeps its passkeys; forget them here so sign-up no longer points to this account.
    if (r.ok) forgetPasskeys(ids)
    if (!r.ok) return toast(r.error, "error")
    await signOut({ redirect: false })
    await refreshAccount()
    toast("Your account is deleted")
    router.replace("/")
  }

  return (
    <div {...stylex.props(st.page)}>
      <PageHead title="Account" subtitle={`Signed in as ${displayName(me)}. Change your profile, how you sign in, and how Kaaru behaves.`} />
      <div {...stylex.props(st.sections)}>
        <ProfileSection me={me} />
        <PublicSection me={me} />
        <MethodsSection me={me} taken={taken} providers={providers} />
        <PrefsSection />
        <ActivitySection />
        <Section id="delete" title="Delete account" subtitle="Removes everything tied to your account. Components you copied stay in your projects.">
          <Row title="What Kaaru keeps" value="Every piece of account data, why it's kept and who handles it." actions={<SmallButton onClick={() => router.push("/privacy-policy")}>Privacy policy</SmallButton>} />
          <Row title="Delete this account" value="There's no undo." actions={<SmallButton onClick={remove}>Delete account</SmallButton>} />
        </Section>
      </div>
    </div>
  )
}

const st = stylex.create({
  page: { width: "100%", maxWidth: 760, marginInline: "auto" },
  sections: { display: "flex", flexDirection: "column", gap: { default: 40, [PHONE]: 28 } },
  loading: { textAlign: "center", color: "var(--k-muted)", paddingTop: 80 },
})
