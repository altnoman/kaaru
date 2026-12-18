import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon, GithubIcon } from "@hugeicons/core-free-icons"

import { Avatar } from "@/components/avatar"
import { GlassArt } from "@/components/glass-art"
import type { AvatarSpec } from "@/lib/avatar"
import { joinedDate } from "@/lib/joined"
import type { Contribution } from "@/lib/server/github"

const PHONE = "@media (max-width: 639px)"

type Props = { name: string; username: string; avatar: AvatarSpec; joined: number; github: string | null; items: Contribution[] | null }

const day = (t: string) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date(t))
const STATE: Record<Contribution["state"], string> = { open: "Open", closed: "Closed", merged: "Merged" }

/** Someone's public page: who they are, and what they asked Kaaru for or gave it. */
export function PublicProfile({ name, username, avatar, joined, github, items }: Props) {
  const requests = items?.filter((i) => i.kind === "request") ?? []
  const submissions = items?.filter((i) => i.kind === "submission") ?? []
  return (
    <div {...stylex.props(st.page)}>
      <header {...stylex.props(st.head)}>
        <Avatar spec={avatar} size={112} shape="circle" label={name} />
        <div {...stylex.props(st.who)}>
          <h1 {...stylex.props(st.name)}>{name}</h1>
          <p {...stylex.props(st.meta)}>
            @{username} · Joined <time dateTime={new Date(joined).toISOString()}>{joinedDate(joined)}</time>
          </p>
          {github ? (
            <a href={`https://github.com/${github}`} rel="noopener" target="_blank" data-sound="link" {...stylex.props(st.gh)}>
              <HugeiconsIcon icon={GithubIcon} size={16} strokeWidth={1.6} />
              {github}
            </a>
          ) : null}
        </div>
      </header>

      {!github ? (
        <Empty text={`${name.split(" ")[0]} hasn't linked GitHub, so there are no requests or submissions to show yet.`} />
      ) : items === null ? (
        <Empty text="GitHub didn't answer just now. Requests and submissions show again in a few minutes." />
      ) : (
        <div {...stylex.props(st.columns)}>
          <List
            title="Submitted"
            subtitle={
              <>
                Components and fixes sent to Kaaru as pull requests.{" "}
                <a href="https://github.com/rakibulism/kaaru/blob/main/CONTRIBUTING.md#send-in-a-component" target="_blank" rel="noopener" {...stylex.props(st.inline)}>
                  How to send one in
                </a>
              </>
            }
            items={submissions}
            empty="No submissions yet."
          />
          <List title="Requested" subtitle="Components asked for as GitHub issues." items={requests} empty="No requests yet." />
        </div>
      )}
    </div>
  )
}

function List({ title, subtitle, items, empty }: { title: string; subtitle: React.ReactNode; items: Contribution[]; empty: string }) {
  return (
    <section {...stylex.props(st.list)}>
      <h2 {...stylex.props(st.listTitle)}>
        {title} <span {...stylex.props(st.count)}>{items.length}</span>
      </h2>
      <p {...stylex.props(st.listSub)}>{subtitle}</p>
      {items.length ? (
        <ul {...stylex.props(st.ul)}>
          {items.map((i) => (
            <li key={i.number}>
              <a href={i.url} target="_blank" rel="noopener" data-sound="link" {...stylex.props(st.item)}>
                <span {...stylex.props(st.itemTitle)}>{i.title}</span>
                <span {...stylex.props(st.itemMeta)}>
                  {STATE[i.state]} · #{i.number} · {day(i.createdAt)}
                  <HugeiconsIcon icon={ArrowUpRight01Icon} size={13} strokeWidth={1.7} />
                </span>
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p {...stylex.props(st.none)}>{empty}</p>
      )}
    </section>
  )
}

function Empty({ text }: { text: string }) {
  return (
    <div {...stylex.props(st.empty)}>
      <GlassArt name="notebook" size={72} />
      <p {...stylex.props(st.emptyText)}>{text}</p>
    </div>
  )
}

const st = stylex.create({
  page: { width: "100%", maxWidth: 960, marginInline: "auto", display: "flex", flexDirection: "column", gap: 48 },
  head: { display: "flex", alignItems: "center", gap: { default: 28, [PHONE]: 18 }, flexWrap: "wrap" },
  who: { display: "flex", flexDirection: "column", gap: 6, minWidth: 0 },
  name: { margin: 0, fontSize: { default: 40, [PHONE]: 30 }, lineHeight: 1.1, fontWeight: 500, letterSpacing: "-0.02em", overflowWrap: "anywhere" },
  meta: { margin: 0, fontSize: 15, color: "var(--k-muted)" },
  gh: { display: "inline-flex", alignItems: "center", gap: 6, marginTop: 4, fontSize: 14, color: "var(--k-text)", textDecoration: "none", width: "fit-content" },
  columns: { display: "grid", gridTemplateColumns: { default: "1fr 1fr", [PHONE]: "1fr" }, gap: { default: 32, [PHONE]: 40 } },
  list: { display: "flex", flexDirection: "column", minWidth: 0 },
  listTitle: { margin: 0, fontSize: 20, fontWeight: 500, display: "flex", alignItems: "baseline", gap: 8 },
  count: { fontSize: 14, color: "var(--k-muted)", fontVariantNumeric: "tabular-nums" },
  inline: { color: "var(--k-text)", textDecoration: "underline", textUnderlineOffset: 3 },
  listSub: { marginTop: 4, marginBottom: 12, fontSize: 14, color: "var(--k-muted)" },
  ul: { listStyle: "none", margin: 0, padding: 0, borderTopWidth: 1, borderTopStyle: "solid", borderTopColor: "var(--k-line)" },
  item: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    paddingBlock: 14,
    paddingInline: 4,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "var(--k-line)",
    color: "var(--k-text)",
    textDecoration: "none",
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
  },
  itemTitle: { fontSize: 15, lineHeight: "22px", fontWeight: 500, overflowWrap: "anywhere" },
  itemMeta: { display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--k-muted)" },
  none: { margin: 0, paddingBlock: 14, fontSize: 14, color: "var(--k-muted)", borderTopWidth: 1, borderTopStyle: "solid", borderTopColor: "var(--k-line)" },
  empty: { display: "flex", alignItems: "center", gap: 20, paddingBlock: 24, borderTopWidth: 1, borderTopStyle: "solid", borderTopColor: "var(--k-line)" },
  emptyText: { margin: 0, maxWidth: 460, fontSize: 15, lineHeight: "22px", color: "var(--k-muted)" },
})
