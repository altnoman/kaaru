"use client"

import { useEffect, useId, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { signOut } from "next-auth/react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Activity01Icon, Logout01Icon, Settings01Icon, UserCircleIcon, UserIcon } from "@hugeicons/core-free-icons"

import { displayName, refreshAccount, signInHref, useAccount } from "@/lib/account"
import { toast } from "@/components/toast"
import { MeAvatar } from "./me-avatar"

const PHONE = "@media (max-width: 639px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"

/** The top bar's account spot: Sign in, or the avatar with a small menu. */
export function AccountMenu() {
  const me = useAccount()
  const pathname = usePathname()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const panelId = useId()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => wrap.current && !wrap.current.contains(e.target as Node) && setOpen(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      setOpen(false)
      trigger.current?.focus()
    }
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  // Unknown yet: keep the spot so the bar doesn't shift when it's filled.
  if (me === undefined) return <span aria-hidden {...stylex.props(styles.placeholder)} />

  if (!me) {
    if (pathname.startsWith("/sign-") || pathname === "/reset") return null
    return (
      <Link href={signInHref()} data-hover-item="" data-sound="link" aria-label="Sign in" {...stylex.props(styles.signIn)}>
        <span {...stylex.props(styles.signInIcon)}>
          <HugeiconsIcon icon={UserCircleIcon} size={18} strokeWidth={1.6} />
        </span>
        <span {...stylex.props(styles.signInText)}>Sign in</span>
      </Link>
    )
  }

  const items = () => Array.from(wrap.current?.querySelectorAll<HTMLElement>("[data-menu-item]") ?? [])
  const move = (d: number) => {
    const list = items()
    const at = list.indexOf(document.activeElement as HTMLElement)
    list[(at + d + list.length) % list.length]?.focus()
  }

  const out = async () => {
    setOpen(false)
    await signOut({ redirect: false })
    await refreshAccount()
    toast("Signed out")
    router.refresh()
  }

  return (
    <div
      ref={wrap}
      onKeyDown={(e) => {
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
        e.preventDefault()
        if (!open) {
          setOpen(true)
          window.setTimeout(() => (e.key === "ArrowDown" ? items()[0] : items().at(-1))?.focus(), 0)
        } else move(e.key === "ArrowDown" ? 1 : -1)
      }}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setOpen(false)}
      {...stylex.props(styles.wrap)}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="menu"
        aria-label={`Account: ${displayName(me)}`}
        data-tip=""
        data-hover-item=""
        data-sound="menu"
        onClick={() => setOpen((o) => !o)}
        {...stylex.props(styles.trigger)}
      >
        <MeAvatar me={me} size={28} />
      </button>
      <div id={panelId} role="menu" aria-label="Account" {...stylex.props(styles.panel, open && styles.panelOpen)}>
        <div {...stylex.props(styles.who)}>
          <MeAvatar me={me} size={40} />
          <div {...stylex.props(styles.whoText)}>
            <span {...stylex.props(styles.name)}>{displayName(me)}</span>
            <span {...stylex.props(styles.sub)}>{me.username ? `@${me.username}` : me.email ?? me.phone ?? me.handle}</span>
          </div>
        </div>
        <div data-hover-group="" {...stylex.props(styles.list)}>
          <Link href="/account" role="menuitem" data-menu-item="" data-hover-item="" data-sound="link" {...stylex.props(styles.item)}>
            <HugeiconsIcon icon={Settings01Icon} size={16} strokeWidth={1.6} />
            Account and settings
          </Link>
          {me.isPublic && me.username ? (
            <Link href={`/u/${me.username}`} role="menuitem" data-menu-item="" data-hover-item="" data-sound="link" {...stylex.props(styles.item)}>
              <HugeiconsIcon icon={UserIcon} size={16} strokeWidth={1.6} />
              Public profile
            </Link>
          ) : null}
          <Link href="/account#activity" role="menuitem" data-menu-item="" data-hover-item="" data-sound="link" {...stylex.props(styles.item)}>
            <HugeiconsIcon icon={Activity01Icon} size={16} strokeWidth={1.6} />
            Activity
          </Link>
          <button type="button" role="menuitem" data-menu-item="" data-hover-item="" data-sound="button" onClick={out} {...stylex.props(styles.item)}>
            <HugeiconsIcon icon={Logout01Icon} size={16} strokeWidth={1.6} />
            Sign out
          </button>
        </div>
      </div>
    </div>
  )
}

const styles = stylex.create({
  placeholder: { width: 36, height: 36, flexShrink: 0 },
  signIn: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 36,
    paddingInline: { default: 13, [PHONE]: 0 },
    width: { default: "auto", [PHONE]: 36 },
    justifyContent: "center",
    borderRadius: 999,
    color: "var(--k-text)",
    fontSize: 14,
    fontWeight: 500,
    textDecoration: "none",
    whiteSpace: "nowrap",
    flexShrink: 0,
  },
  signInIcon: { display: { default: "none", [PHONE]: "inline-flex" } },
  signInText: { display: { default: "inline", [PHONE]: "none" } },
  wrap: { position: "relative", flexShrink: 0 },
  trigger: {
    display: "inline-grid",
    placeItems: "center",
    width: 36,
    height: 36,
    padding: 0,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: "transparent",
    cursor: "pointer",
  },
  panel: {
    position: "absolute",
    top: "calc(100% + 12px)",
    right: 0,
    zIndex: 30,
    width: 260,
    padding: 6,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 18,
    backgroundColor: "var(--k-canvas)",
    opacity: 0,
    transform: { default: "translateY(-4px)", [REDUCED]: "none" },
    visibility: "hidden",
    pointerEvents: "none",
    transitionProperty: "opacity, transform, visibility",
    transitionDuration: "140ms",
    transitionTimingFunction: "ease-out",
  },
  panelOpen: { opacity: 1, transform: "none", visibility: "visible", pointerEvents: "auto", transitionProperty: "opacity, transform" },
  who: { display: "flex", alignItems: "center", gap: 10, paddingTop: 10, paddingBottom: 12, paddingInline: 10 },
  whoText: { display: "flex", flexDirection: "column", minWidth: 0 },
  name: { fontSize: 14, fontWeight: 500, lineHeight: "20px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  sub: { fontSize: 13, lineHeight: "18px", color: "var(--k-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  list: { display: "flex", flexDirection: "column", gap: 2, paddingTop: 4, borderTopWidth: 1, borderTopStyle: "solid", borderTopColor: "var(--k-line)" },
  item: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    width: "100%",
    height: 38,
    paddingInline: 10,
    borderWidth: 0,
    borderRadius: 12,
    backgroundColor: { default: "transparent", ":focus-visible": "var(--k-fill)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 14,
    textAlign: "left",
    textDecoration: "none",
    cursor: "pointer",
    outlineOffset: { default: 2, ":focus-visible": -2 },
  },
})
