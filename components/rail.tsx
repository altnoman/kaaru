"use client"

import { useId } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import * as stylex from "@stylexjs/stylex"

export type RailCategory = { id: string; title: string; group: string; count: number }
export type RailFamily = { id: string; title: string; count: number }

type Props = { categories: RailCategory[]; families: RailFamily[]; total: number }

/** The left rail: the agent links first (people hunted for them at the bottom), then every category by group and every look, each with its count. */
export function Rail({ categories, families, total }: Props) {
  const pathname = usePathname()
  // The rail renders twice (beside the grid and in the phone sheet), so ids need a prefix.
  const uid = useId()
  const groups = [...new Set(categories.map((c) => c.group))]
  // A variant page lights up its category.
  const isOn = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"))

  const item = (href: string, label: string, count: number) => (
    <li key={href}>
      <Link href={href} aria-current={isOn(href) ? "page" : undefined} {...stylex.props(styles.link, isOn(href) && styles.linkOn)}>
        <span {...stylex.props(styles.label)}>{label}</span>
        <span {...stylex.props(styles.count)}>{count}</span>
      </Link>
    </li>
  )

  return (
    <nav aria-label="Browse" {...stylex.props(styles.root)}>
      <ul {...stylex.props(styles.list)}>
        {item("/", "All components", total)}
        <li>
          <Link
            href="/looks"
            aria-current={pathname === "/looks" ? "page" : undefined}
            {...stylex.props(styles.link, pathname === "/looks" && styles.linkOn)}
          >
            <span {...stylex.props(styles.label)}>All looks</span>
            <span {...stylex.props(styles.count)}>{families.length}</span>
          </Link>
        </li>
      </ul>

      <section aria-labelledby={`${uid}-agents`} {...stylex.props(styles.group)}>
        <h2 id={`${uid}-agents`} {...stylex.props(styles.heading)}>
          For agents
        </h2>
        <ul {...stylex.props(styles.list)}>
          <li>
            <Link href="/connect" {...stylex.props(styles.link, pathname === "/connect" && styles.linkOn)}>
              <span {...stylex.props(styles.label)}>MCP server</span>
            </Link>
          </li>
          <li>
            <a href="/llms.txt" {...stylex.props(styles.link, styles.mono)}>
              llms.txt
            </a>
          </li>
          <li>
            <a href="/registry.json" {...stylex.props(styles.link, styles.mono)}>
              registry.json
            </a>
          </li>
        </ul>
      </section>

      {groups.map((g) => (
        <section key={g} aria-labelledby={`${uid}-${g}`} {...stylex.props(styles.group)}>
          <h2 id={`${uid}-${g}`} {...stylex.props(styles.heading)}>
            {g}
          </h2>
          <ul {...stylex.props(styles.list)}>
            {categories.filter((c) => c.group === g).map((c) => item(`/${c.id}`, c.title, c.count))}
          </ul>
        </section>
      ))}

      <section aria-labelledby={`${uid}-looks`} {...stylex.props(styles.group)}>
        <h2 id={`${uid}-looks`} {...stylex.props(styles.heading)}>
          Looks
        </h2>
        <ul {...stylex.props(styles.list)}>{families.map((f) => item(`/looks/${f.id}`, f.title, f.count))}</ul>
      </section>

    </nav>
  )
}

const styles = stylex.create({
  root: { display: "flex", flexDirection: "column", gap: 24 },
  group: { display: "flex", flexDirection: "column", gap: 8 },
  heading: {
    margin: 0,
    paddingInline: 12,
    fontSize: 12,
    lineHeight: "16px",
    fontWeight: 400,
    letterSpacing: "0.025em",
    textTransform: "uppercase",
    color: "var(--k-faint)",
  },
  list: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 2 },
  link: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 32,
    paddingBlock: 6,
    paddingInline: 12,
    borderRadius: 14,
    color: { default: "var(--k-muted)", ":hover": "var(--k-text)" },
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    fontSize: 14,
    lineHeight: "20px",
    textDecoration: "none",
    transitionProperty: "background-color, color",
    transitionDuration: "120ms",
  },
  linkOn: {
    color: { default: "var(--k-text)", ":hover": "var(--k-text)" },
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill)" },
    fontWeight: 500,
  },
  label: { minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  count: { flexShrink: 0, fontSize: 12, lineHeight: "16px", fontWeight: 400, color: "var(--k-faint)", fontVariantNumeric: "tabular-nums" },
  mono: { fontFamily: "var(--font-mono), ui-monospace, monospace", fontSize: 13 },
})
