"use client"

import { useEffect, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"

import { GlassArt } from "./glass-art"
import { toast } from "./toast"
import { readNotifyState, turnOnNotifications } from "@/lib/notify"
import { play } from "@/lib/sound"

const PHONE = "@media (max-width: 639px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"
const SEEN = "kaaru-notify-asked"
const VISITS = "kaaru-visits"
// Ask only once someone has looked around: a few pages in, after a little while.
const MIN_PAGES = 3
const WAIT_MS = 20_000
const QUIET_DAYS = 30

/**
 * Asks, once and gently, whether to hear about new components. The browser's own prompt only
 * appears after "Turn on", never on page load. "Not now" keeps it away for a month.
 */
export function NotifyPrompt() {
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let pages = 0
    try {
      pages = Number(sessionStorage.getItem(VISITS) ?? "0") + 1
      sessionStorage.setItem(VISITS, String(pages))
      const asked = Number(localStorage.getItem(SEEN) ?? "0")
      if (asked && Date.now() - asked < QUIET_DAYS * 864e5) return
    } catch {
      return
    }
    if (pages < MIN_PAGES) return
    const t = setTimeout(async () => {
      if ((await readNotifyState()) === "default") setShow(true)
    }, WAIT_MS)
    return () => clearTimeout(t)
  }, [])

  // An update arrived while Kaaru is open: the chime, and a note in the page.
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type !== "kaaru-push") return
      play("chime")
      toast(String(e.data.title ?? "Kaaru updated"), "done", { label: "See it", run: () => location.assign(String(e.data.url ?? "/")) })
    }
    navigator.serviceWorker.addEventListener("message", onMessage)
    return () => navigator.serviceWorker.removeEventListener("message", onMessage)
  }, [])

  const close = () => {
    setShow(false)
    try {
      localStorage.setItem(SEEN, String(Date.now()))
    } catch {}
  }

  const on = async () => {
    setBusy(true)
    const s = await turnOnNotifications().catch(() => "default" as const)
    setBusy(false)
    close()
    if (s === "on") {
      play("chime")
      toast("You'll hear when new components land")
    } else if (s === "denied") toast("Notifications are blocked for Kaaru. Allow them in your browser's site settings.", "error")
  }

  if (!show) return null
  return (
    <aside role="dialog" aria-labelledby="notify-t" aria-describedby="notify-d" {...stylex.props(styles.card)}>
      <GlassArt name="bell" size={44} />
      <div {...stylex.props(styles.text)}>
        <p id="notify-t" {...stylex.props(styles.title)}>
          Hear about new components
        </p>
        <p id="notify-d" {...stylex.props(styles.body)}>
          A short note with a soft chime when new parts or updates land. Nothing else.
        </p>
        <div {...stylex.props(styles.actions)}>
          <button type="button" onClick={on} disabled={busy} data-sound="toggle" {...stylex.props(styles.button, styles.primary)}>
            Turn on
          </button>
          <button type="button" onClick={close} data-sound="button" {...stylex.props(styles.button, styles.quiet)}>
            Not now
          </button>
        </div>
      </div>
      <button type="button" onClick={close} aria-label="Close" {...stylex.props(styles.close)}>
        <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={1.7} />
      </button>
    </aside>
  )
}

const rise = stylex.keyframes({ from: { opacity: 0, transform: "translateY(12px)" }, to: { opacity: 1, transform: "none" } })

const styles = stylex.create({
  card: {
    position: "fixed",
    zIndex: 40,
    left: { default: 20, [PHONE]: 12 },
    right: { default: "auto", [PHONE]: 12 },
    bottom: { default: 20, [PHONE]: "max(12px, env(safe-area-inset-bottom))" },
    width: { default: 360, [PHONE]: "auto" },
    display: "flex",
    gap: 14,
    alignItems: "flex-start",
    padding: 16,
    paddingRight: 40,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 20,
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-text)",
    animationName: { default: rise, [REDUCED]: "none" },
    animationDuration: "260ms",
    animationTimingFunction: "cubic-bezier(0.32, 0.72, 0, 1)",
  },
  text: { display: "flex", flexDirection: "column", gap: 4, minWidth: 0 },
  title: { margin: 0, fontSize: 15, lineHeight: "22px", fontWeight: 500 },
  body: { margin: 0, fontSize: 14, lineHeight: "20px", color: "var(--k-muted)", textWrap: "pretty" },
  actions: { display: "flex", gap: 8, marginTop: 10 },
  button: {
    height: 34,
    paddingInline: 14,
    borderWidth: 0,
    borderRadius: 999,
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    ":focus-visible": { outline: "2px solid var(--k-focus)", outlineOffset: 2 },
  },
  primary: { backgroundColor: "var(--k-text)", color: "var(--k-canvas)" },
  quiet: { backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" }, color: "var(--k-text)" },
  close: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    display: "grid",
    placeItems: "center",
    padding: 0,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    color: "var(--k-muted)",
    cursor: "pointer",
    ":focus-visible": { outline: "2px solid var(--k-focus)", outlineOffset: 2 },
  },
})
