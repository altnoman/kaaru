"use client"

import { useEffect, useRef, useState, useTransition, type MouseEvent } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { RefreshIcon } from "@hugeicons/core-free-icons"

import { ErrorArt, useRetryArt } from "./error-art"

const PHONE = "@media (max-width: 639px)"

type Props = {
  error: unknown
  retry: () => void
}

/**
 * A retry that fails mounts this view again from scratch, so the last attempt is remembered
 * outside it: the same error on the same address, a few seconds ago, means trying again didn't
 * help. A retry that works unmounts every view, and then the memory goes with them.
 */
let lastRetry: { path: string; at: number; key: string; refocus: boolean } | null = null
let views = 0
const AGAIN_WINDOW = 15_000

const keyOf = (error: unknown, digest: string | null) => digest ?? (error instanceof Error ? error.message : String(error))

/**
 * When a page throws. What the person wants is the page back, so the one action is to try again;
 * every component is the way out. If trying again fails, a line under the buttons says so, and
 * the buttons stay where they were, so a second click still lands on Try again. The reference
 * matches the server log, for anyone reporting it.
 */
export function ErrorView({ error, retry }: Props) {
  const digest = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null
  // Only ever true after a click in this tab, so the server's first render (false) still matches.
  const [again] = useState(() => {
    if (typeof window === "undefined" || !lastRetry) return false
    const r = lastRetry
    return r.path === window.location.pathname && r.key === keyOf(error, digest) && Date.now() - r.at < AGAIN_WINDOW
  })
  const [pending, startRetry] = useTransition()
  const art = useRetryArt({ again, pending })
  const tryRef = useRef<HTMLButtonElement>(null)

  // A retry that ends with this same view still mounted failed too, just without a remount.
  const [wasPending, setWasPending] = useState(pending)
  const [failedHere, setFailedHere] = useState(false)
  if (pending !== wasPending) {
    setWasPending(pending)
    if (!pending) setFailedHere(true)
  }
  const failedAgain = again || failedHere

  // The status line starts empty and fills a moment later, so screen readers announce it; the
  // remount took keyboard focus with the old button, so it goes back to the new one.
  const [status, setStatus] = useState("")
  useEffect(() => {
    if (!failedAgain) return
    if (again && lastRetry?.refocus) tryRef.current?.focus()
    const timer = window.setTimeout(() => setStatus("It failed again, so this page may be down for a while. Every component is still a click away."), 150)
    return () => window.clearTimeout(timer)
  }, [failedAgain, again])

  useEffect(() => {
    views++
    return () => {
      views--
      // A failed retry swaps one view for the next in the same commit; none left means it worked.
      window.setTimeout(() => {
        if (views === 0) lastRetry = null
      })
    }
  }, [])

  useEffect(() => {
    console.error(error)
  }, [error])

  const onRetry = (e: MouseEvent<HTMLButtonElement>) => {
    if (pending) return
    lastRetry = { path: window.location.pathname, at: Date.now(), key: keyOf(error, digest), refocus: e.currentTarget.matches(":focus-visible") }
    setStatus("")
    startRetry(() => retry())
  }

  return (
    <section aria-labelledby="error-title" {...stylex.props(styles.root)}>
      <title>Something went wrong | Kaaru</title>
      <ErrorArt variant="broken" pose={art.pose} />
      <h1 id="error-title" {...stylex.props(styles.title)}>
        Something went wrong on this page
      </h1>
      <p {...stylex.props(styles.subtitle)}>It&apos;s usually a one-off, so trying again often brings it back.</p>
      <div {...stylex.props(styles.actions)}>
        {/* aria-disabled, not disabled: a disabled button drops keyboard focus mid-retry. */}
        <button ref={tryRef} type="button" {...art.bind} onClick={onRetry} aria-disabled={pending || undefined} {...stylex.props(styles.primary, pending && styles.busy)}>
          <HugeiconsIcon icon={RefreshIcon} size={16} strokeWidth={1.7} />
          {pending ? "Trying again…" : "Try again"}
        </button>
        {/* A plain link, not next/link: a full load starts clean if the app itself is what broke. */}
        <a href="/" {...stylex.props(styles.link)}>
          Browse all components
        </a>
      </div>
      <p role="status" {...stylex.props(styles.status)}>
        {status}
      </p>
      {digest ? (
        <p {...stylex.props(styles.reference)}>
          If you report this, include reference <code {...stylex.props(styles.code)}>{digest}</code>.
        </p>
      ) : null}
    </section>
  )
}

const styles = stylex.create({
  root: {
    width: "min(640px, 100%)",
    marginInline: "auto",
    paddingTop: { default: "6vh", [PHONE]: 8 },
  },
  title: {
    margin: 0,
    fontSize: { default: 40, [PHONE]: 30 },
    lineHeight: { default: "48px", [PHONE]: "38px" },
    fontWeight: 500,
    letterSpacing: "-0.02em",
    textWrap: "balance",
  },
  subtitle: {
    margin: 0,
    marginTop: 16,
    maxWidth: 520,
    fontSize: 16,
    lineHeight: "24px",
    color: "var(--k-muted)",
    textWrap: "pretty",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 20,
    rowGap: 12,
    marginTop: 28,
  },
  primary: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    height: 44,
    paddingInline: 20,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: "var(--k-text)",
    color: "var(--k-canvas)",
    font: "inherit",
    fontSize: 15,
    fontWeight: 500,
    textDecoration: "none",
    cursor: "pointer",
  },
  busy: { cursor: "progress" },
  link: {
    color: "var(--k-text)",
    fontSize: 15,
    textDecorationLine: "underline",
    textDecorationColor: { default: "var(--k-line-strong)", ":hover": "currentColor" },
    textUnderlineOffset: 4,
    textDecorationThickness: 1,
  },
  // Always in the page (an empty live region), taking no room until it has something to say.
  status: {
    margin: 0,
    marginTop: { default: 20, ":empty": 0 },
    maxWidth: 520,
    fontSize: 15,
    lineHeight: "24px",
    color: "var(--k-text)",
    textWrap: "pretty",
  },
  reference: { margin: 0, marginTop: 32, fontSize: 13, lineHeight: "20px", color: "var(--k-muted)", overflowWrap: "anywhere" },
  // global-error has no next/font variables, so the fallback sits inside var().
  code: { fontFamily: "var(--font-mono, ui-monospace), monospace", color: "var(--k-text)" },
})
