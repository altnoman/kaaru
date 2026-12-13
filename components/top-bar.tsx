"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Menu01Icon } from "@hugeicons/core-free-icons"

import { KaaruLogo } from "./logo"
import { Search } from "./search"
import { Sheet } from "./sheet"
import { ThemeToggle } from "./theme-toggle"

const PHONE = "@media (max-width: 639px)"
// Matches the width where the search pill becomes an icon (components/search.tsx).
const COMPACT = "@media (max-width: 1039px)"

const NAV = [
  { href: "/", label: "Components" },
  { href: "/looks", label: "Looks" },
  { href: "/connect", label: "MCP" },
]

/** Which top-level section a path belongs to; category and variant pages are Components. */
function section(pathname: string) {
  if (pathname === "/looks" || pathname.startsWith("/looks/")) return "/looks"
  if (pathname === "/connect") return "/connect"
  return "/"
}

export function TopBar() {
  const pathname = usePathname()
  const current = section(pathname)
  const [menu, setMenu] = useState(false)

  useEffect(() => setMenu(false), [pathname])

  return (
    <header {...stylex.props(styles.bar)}>
      <div {...stylex.props(styles.left)}>
        <Link href="/" aria-label="Kaaru home" {...stylex.props(styles.home)}>
          <KaaruLogo size={22} />
        </Link>
        <nav aria-label="Sections" {...stylex.props(styles.nav)}>
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={current === n.href ? "page" : undefined}
              {...stylex.props(styles.navLink, current === n.href && styles.navLinkOn)}
            >
              {n.label}
            </Link>
          ))}
        </nav>
      </div>

      <div {...stylex.props(styles.center)}>
        <Search />
      </div>

      <div {...stylex.props(styles.right)}>
        <ThemeToggle />
        <button
          type="button"
          onClick={() => setMenu(true)}
          aria-label="Open menu"
          aria-haspopup="dialog"
          {...stylex.props(styles.menuButton)}
        >
          <HugeiconsIcon icon={Menu01Icon} size={18} strokeWidth={1.6} />
        </button>
      </div>

      <Sheet open={menu} onClose={() => setMenu(false)} title="Menu">
        <nav aria-label="Sections" {...stylex.props(styles.sheetNav)}>
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setMenu(false)}
              aria-current={current === n.href ? "page" : undefined}
              {...stylex.props(styles.sheetLink, current === n.href && styles.navLinkOn)}
            >
              {n.label}
            </Link>
          ))}
          <p {...stylex.props(styles.sheetLabel)}>For agents</p>
          <a href="/llms.txt" {...stylex.props(styles.sheetLink, styles.mono)}>
            llms.txt
          </a>
          <a href="/registry.json" {...stylex.props(styles.sheetLink, styles.mono)}>
            registry.json
          </a>
        </nav>
      </Sheet>
    </header>
  )
}

const styles = stylex.create({
  bar: {
    position: "relative",
    zIndex: 10,
    display: "grid",
    // Search is centered while it is a pill; once it shrinks to an icon it joins the right side.
    gridTemplateColumns: { default: "minmax(0, 1fr) auto minmax(0, 1fr)", [COMPACT]: "minmax(0, 1fr) auto auto" },
    alignItems: "center",
    columnGap: { default: 12, [COMPACT]: 4 },
    height: { default: 72, [PHONE]: 56 },
    paddingInline: { default: 20, [PHONE]: 12 },
    backgroundColor: "var(--k-canvas)",
  },
  left: { display: "flex", alignItems: "center", gap: 16, minWidth: 0 },
  home: {
    display: "inline-flex",
    alignItems: "center",
    height: 36,
    paddingInline: 4,
    borderRadius: 10,
    color: "var(--k-text)",
    textDecoration: "none",
    flexShrink: 0,
  },
  nav: { display: { default: "flex", [PHONE]: "none" }, alignItems: "center", gap: 4 },
  navLink: {
    display: "inline-flex",
    alignItems: "center",
    height: 36,
    paddingInline: 13,
    borderRadius: 999,
    color: "var(--k-text)",
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    fontSize: 14,
    fontWeight: 500,
    textDecoration: "none",
    whiteSpace: "nowrap",
    transitionProperty: "background-color",
    transitionDuration: "120ms",
  },
  navLinkOn: { backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" } },
  center: { display: "flex", justifyContent: "center" },
  right: { display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 4 },
  menuButton: {
    display: { default: "none", [PHONE]: "inline-grid" },
    placeItems: "center",
    width: 36,
    height: 36,
    padding: 0,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    color: "var(--k-text)",
    cursor: "pointer",
  },
  sheetNav: { display: "flex", flexDirection: "column", gap: 2 },
  sheetLink: {
    display: "flex",
    alignItems: "center",
    height: 44,
    paddingInline: 12,
    borderRadius: 14,
    color: "var(--k-text)",
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    fontSize: 16,
    textDecoration: "none",
  },
  sheetLabel: {
    margin: 0,
    marginTop: 16,
    marginBottom: 4,
    paddingInline: 12,
    fontSize: 12,
    letterSpacing: "0.02em",
    textTransform: "uppercase",
    color: "var(--k-faint)",
  },
  mono: { fontFamily: "var(--font-mono), ui-monospace, monospace", fontSize: 14, color: "var(--k-muted)" },
})
