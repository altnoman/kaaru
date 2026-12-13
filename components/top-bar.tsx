"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Menu01Icon } from "@hugeicons/core-free-icons"

import { Collection } from "./collection"
import { KaaruLogo } from "./logo"
import { Search } from "./search"
import { Sheet } from "./sheet"
import { ThemeToggle } from "./theme-toggle"

const PHONE = "@media (max-width: 639px)"
// Matches the width where the search pill becomes an icon (components/search.tsx).
const COMPACT = "@media (max-width: 1039px)"
const FILES_HIDE = "@media (max-width: 1279px)"

const NAV = [
  { href: "/", label: "Components" },
  { href: "/looks", label: "Looks" },
]

// Agent links sit on the right of the bar, where people look for them (they were lost at the
// bottom of the rail). The two files drop off first as the bar narrows; phones get them in the menu.
const AGENT_FILES = [
  { href: "/llms.txt", label: "llms.txt" },
  { href: "/registry.json", label: "registry.json" },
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
      {/* Progressive blur: stacked layers, each blurring more and masked to a lower band, so the
          page fades into the bar instead of meeting a hard edge. */}
      <div aria-hidden {...stylex.props(styles.blur)}>
        {[styles.blur0, styles.blur1, styles.blur2, styles.blur3, styles.blur4].map((layer, i) => (
          <span key={i} {...stylex.props(styles.blurLayer, layer)} />
        ))}
        <span {...stylex.props(styles.tint)} />
      </div>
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
        <nav aria-label="For agents" {...stylex.props(styles.agents)}>
          <Link
            href="/connect"
            aria-current={current === "/connect" ? "page" : undefined}
            {...stylex.props(styles.navLink, current === "/connect" && styles.navLinkOn)}
          >
            MCP server
          </Link>
          {AGENT_FILES.map((f) => (
            <a key={f.href} href={f.href} {...stylex.props(styles.navLink, styles.fileLink)}>
              {f.label}
            </a>
          ))}
        </nav>
        <Collection />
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
          <Link
            href="/connect"
            onClick={() => setMenu(false)}
            aria-current={current === "/connect" ? "page" : undefined}
            {...stylex.props(styles.sheetLink, current === "/connect" && styles.navLinkOn)}
          >
            MCP server
          </Link>
          {AGENT_FILES.map((f) => (
            <a key={f.href} href={f.href} {...stylex.props(styles.sheetLink, styles.mono)}>
              {f.label}
            </a>
          ))}
        </nav>
      </Sheet>
    </header>
  )
}

const styles = stylex.create({
  bar: {
    // Stays on top while the page scrolls under it.
    position: "sticky",
    top: 0,
    zIndex: 20,
    display: "grid",
    // Search is centered while it is a pill; once it shrinks to an icon it joins the right side.
    gridTemplateColumns: { default: "minmax(0, 1fr) auto minmax(0, 1fr)", [COMPACT]: "minmax(0, 1fr) auto auto" },
    alignItems: "center",
    columnGap: { default: 12, [COMPACT]: 4 },
    height: { default: 72, [PHONE]: 56 },
    paddingInline: { default: 20, [PHONE]: 12 },
  },
  blur: { position: "absolute", insetInline: 0, top: 0, height: "calc(100% + 24px)", zIndex: -1, pointerEvents: "none" },
  blurLayer: { position: "absolute", inset: 0 },
  blur0: { backdropFilter: "blur(1px)", maskImage: "linear-gradient(to bottom, #000 0%, #000 60%, transparent 100%)" },
  blur1: { backdropFilter: "blur(2px)", maskImage: "linear-gradient(to bottom, #000 0%, #000 50%, transparent 85%)" },
  blur2: { backdropFilter: "blur(4px)", maskImage: "linear-gradient(to bottom, #000 0%, #000 40%, transparent 72%)" },
  blur3: { backdropFilter: "blur(8px)", maskImage: "linear-gradient(to bottom, #000 0%, #000 30%, transparent 60%)" },
  blur4: { backdropFilter: "blur(16px)", maskImage: "linear-gradient(to bottom, #000 0%, transparent 48%)" },
  tint: {
    position: "absolute",
    inset: 0,
    backgroundImage: "linear-gradient(to bottom, var(--k-bar) 0%, var(--k-bar) 45%, transparent 100%)",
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
  right: { display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 4, minWidth: 0 },
  agents: { display: { default: "flex", [PHONE]: "none" }, alignItems: "center", gap: 2, marginRight: 4 },
  fileLink: {
    display: { default: "inline-flex", [FILES_HIDE]: "none" },
    paddingInline: 10,
    color: { default: "var(--k-muted)", ":hover": "var(--k-text)" },
    fontFamily: "var(--font-mono), ui-monospace, monospace",
    fontSize: 13,
    fontWeight: 400,
  },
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
