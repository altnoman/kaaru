import type { Metadata } from "next"
import Link from "next/link"
import * as stylex from "@stylexjs/stylex"

import { PageHead } from "@/components/page-head"

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What Kaaru keeps about you, why, where it lives, and how to remove it.",
  alternates: { canonical: "/privacy-policy" },
}

const UPDATED = "December 18, 2026"
const PHONE = "@media (max-width: 639px)"

type Item = { what: string; why: string }

const ACCOUNT: Item[] = [
  { what: "Your first and last name", why: "Shown on your account and, if you make it public, your profile." },
  { what: "Email and phone number, if you add them", why: "To sign in with them. Kaaru never emails, texts or calls you." },
  { what: "Your password, stored only as a scrypt hash", why: "To check it when you sign in. Nobody can read the password back, us included." },
  { what: "Fingerprint and face sign-in (passkeys)", why: "Only the public key your device makes and its name. Your fingerprint and face never leave your device." },
  { what: "Your authenticator app's secret, encrypted", why: "To check the six-digit codes it shows." },
  { what: "Linked accounts: Google, GitHub, Microsoft, LinkedIn, Facebook, X, Discord, GitLab", why: "The service's id for you and one label (a username or email) so you can sign in with it. We don't get or keep their passwords, posts, contacts or friends." },
  { what: "Your username, public or private setting, and avatar choices", why: "To build your profile. Avatars are drawn from parts you pick; Kaaru takes no photos." },
  { what: "Saved components, folders and settings (theme, sounds, notifications)", why: "So they follow you to any device." },
  { what: "Your activity log", why: "Sign-ins, account changes, saves, searches, pages opened and requests, so you can see what happened in your account. Only you can see it." },
]

const SERVICES: Item[] = [
  { what: "Vercel", why: "Hosts the site. Like any web host, it handles the requests your browser sends." },
  { what: "Turso", why: "Stores the account data above, in its database." },
  { what: "The sign-in service you choose", why: "Google, GitHub, Microsoft, LinkedIn, Facebook, X, Discord or GitLab, when you use it to sign in or link it. Their own privacy policies apply on their side." },
  { what: "GitHub", why: "If you link GitHub and make your profile public, Kaaru reads the issues and pull requests you opened on its repository and shows them there." },
  { what: "Your browser's push service", why: "If you turn on notifications, update notes reach your browser through its maker's push service (for example Google or Mozilla)." },
  { what: "Hugging Face", why: "Image search downloads open models from Hugging Face once. Your images are read on your device and never uploaded." },
]

const ON_DEVICE: Item[] = [
  { what: "Session cookie", why: "Keeps you signed in for up to 30 days. It holds a signed account id, nothing else." },
  { what: "Short-lived security cookies", why: "Used for a few minutes while you add a fingerprint, face or authenticator, link a service or reset a password." },
  { what: "Notifications, if you turn them on", why: "Your browser's push address and keys (no name or email), to send update notes. It belongs to the browser, not your account: turning notifications off, in Account or the browser, deletes it." },
  { what: "Local storage", why: "Your theme, sound settings, a copy of your saved items, and whether you've been asked about notifications." },
]

export default function PrivacyPolicy() {
  return (
    <article {...stylex.props(st.page)}>
      <PageHead title="Privacy policy" subtitle={`How Kaaru handles your data. Updated ${UPDATED}.`} />

      <section {...stylex.props(st.section)}>
        <h2 {...stylex.props(st.h2)}>The short version</h2>
        <ul {...stylex.props(st.points)}>
          <li>You can browse, search and copy components without an account. Nothing about you is stored for that.</li>
          <li>An account keeps only what it needs to sign you in and keep your saves, settings and activity.</li>
          <li>No ads, no analytics or tracking scripts, and nothing is sold or shared for marketing.</li>
          <li>You can delete your account and everything in it at any time.</li>
        </ul>
      </section>

      <Table title="What your account keeps" items={ACCOUNT} />
      <Table title="Who else handles it" subtitle="Only these, and only to run Kaaru." items={SERVICES} />
      <Table title="Cookies, browser storage and notifications" items={ON_DEVICE} />

      <section {...stylex.props(st.section)}>
        <h2 {...stylex.props(st.h2)}>Public profiles</h2>
        <p {...stylex.props(st.p)}>
          Profiles are private until you make yours public. A public profile shows your avatar, name, username, the month you joined, and, if
          you linked GitHub, your GitHub username and the components you requested or submitted. Never your email, phone, saves or activity.
        </p>
      </section>

      <section {...stylex.props(st.section)}>
        <h2 {...stylex.props(st.h2)}>How long it&apos;s kept, and your choices</h2>
        <p {...stylex.props(st.p)}>
          Your data stays until you change or remove it. From{" "}
          <Link href="/account" {...stylex.props(st.link)}>
            Account
          </Link>{" "}
          you can edit your name and contact details, unlink any service, clear your activity log, turn sounds and notifications off, and
          delete your account. Deleting it removes your account, sign-in methods, linked accounts, saves, settings and activity from our
          database right away. Failed sign-in attempts are counted for 15 minutes to stop guessing, then deleted.
        </p>
      </section>

      <section {...stylex.props(st.section)}>
        <h2 {...stylex.props(st.h2)}>Children</h2>
        <p {...stylex.props(st.p)}>Kaaru is a tool for people who build software and isn&apos;t meant for children under 13.</p>
      </section>

      <section {...stylex.props(st.section)}>
        <h2 {...stylex.props(st.h2)}>Changes and questions</h2>
        <p {...stylex.props(st.p)}>
          If this policy changes, the date at the top changes with it, and anything that matters is noted in the changelog. For questions,{" "}
          <a href="https://github.com/rakibulism/kaaru/issues" rel="noopener" target="_blank" {...stylex.props(st.link)}>
            open an issue on GitHub
          </a>
          ; please leave personal details out of it, since issues are public.
        </p>
      </section>
    </article>
  )
}

function Table({ title, subtitle, items }: { title: string; subtitle?: string; items: Item[] }) {
  return (
    <section {...stylex.props(st.section)}>
      <h2 {...stylex.props(st.h2)}>{title}</h2>
      {subtitle ? <p {...stylex.props(st.p)}>{subtitle}</p> : null}
      <dl {...stylex.props(st.list)}>
        {items.map((i) => (
          <div key={i.what} {...stylex.props(st.row)}>
            <dt {...stylex.props(st.what)}>{i.what}</dt>
            <dd {...stylex.props(st.why)}>{i.why}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

const st = stylex.create({
  page: { width: "100%", maxWidth: 760, display: "flex", flexDirection: "column", gap: 40, paddingBottom: 64 },
  section: { display: "flex", flexDirection: "column", gap: 12 },
  h2: { margin: 0, fontSize: 20, lineHeight: "28px", fontWeight: 500, letterSpacing: "-0.01em" },
  p: { margin: 0, fontSize: 15, lineHeight: "24px", color: "var(--k-muted)", textWrap: "pretty" },
  points: { margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 8, fontSize: 15, lineHeight: "24px", color: "var(--k-text)" },
  list: { margin: 0, borderTopWidth: 1, borderTopStyle: "solid", borderTopColor: "var(--k-line)" },
  row: {
    display: "grid",
    gridTemplateColumns: { default: "minmax(0, 2fr) minmax(0, 3fr)", [PHONE]: "1fr" },
    gap: { default: 24, [PHONE]: 4 },
    paddingBlock: 14,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "var(--k-line)",
  },
  what: { margin: 0, fontSize: 15, lineHeight: "22px", fontWeight: 500, color: "var(--k-text)" },
  why: { margin: 0, fontSize: 15, lineHeight: "22px", color: "var(--k-muted)", textWrap: "pretty" },
  link: { color: "var(--k-text)", textDecoration: "underline", textUnderlineOffset: 3 },
})
