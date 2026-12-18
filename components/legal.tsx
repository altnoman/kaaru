import type { ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"

import { PageHead } from "@/components/page-head"

const PHONE = "@media (max-width: 639px)"

export type LegalItem = { what: string; why: ReactNode }

/** The frame for Kaaru's legal pages: a title, the date it last changed, then sections. */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <article {...stylex.props(st.page)}>
      <PageHead title={title} subtitle={`Updated ${updated}.`} />
      {children}
    </article>
  )
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section {...stylex.props(st.section)}>
      <h2 {...stylex.props(st.h2)}>{title}</h2>
      {children}
    </section>
  )
}

export const P = ({ children }: { children: ReactNode }) => <p {...stylex.props(st.p)}>{children}</p>

export function Points({ items }: { items: ReactNode[] }) {
  return (
    <ul {...stylex.props(st.points)}>
      {items.map((i, k) => (
        <li key={k}>{i}</li>
      ))}
    </ul>
  )
}

/** Pairs of a thing and what it's for, as a two-column list (one column on phones). */
export function LegalTable({ title, subtitle, items }: { title: string; subtitle?: string; items: LegalItem[] }) {
  return (
    <LegalSection title={title}>
      {subtitle ? <P>{subtitle}</P> : null}
      <dl {...stylex.props(st.list)}>
        {items.map((i) => (
          <div key={i.what} {...stylex.props(st.row)}>
            <dt {...stylex.props(st.what)}>{i.what}</dt>
            <dd {...stylex.props(st.why)}>{i.why}</dd>
          </div>
        ))}
      </dl>
    </LegalSection>
  )
}

export function A({ href, children }: { href: string; children: ReactNode }) {
  const outside = /^https?:/.test(href)
  return (
    <a href={href} {...(outside ? { rel: "noopener", target: "_blank" } : {})} {...stylex.props(st.link)}>
      {children}
    </a>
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
