"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

import { track, useAccount, type Prefs } from "@/lib/account"
import { mergeSaved, onSavedChange, readSaved, replaceSaved } from "@/lib/collection"
import { setThemeChoice } from "@/lib/theme"
import { resendSubscription } from "@/lib/notify"
import { setSoundPrefs } from "@/lib/sound"
import { PENDING_SAVE } from "@/components/save-button"
import { toast } from "@/components/toast"

// Which account this browser's saved copy belongs to.
const OWNER = "kaaru-saved-owner"

/**
 * Keeps the account and this browser in step: saved parts and folders, and the theme. On the
 * first sign-in on a device, anything saved there before joins the account. Signing out leaves
 * nothing behind for the next person on the device.
 */
export function AccountSync() {
  const me = useAccount()
  const ready = useRef<string | null>(null)

  useEffect(() => {
    if (me === undefined) return
    if (!me) {
      // Signed out: drop the copy that belonged to an account.
      if (localStorage.getItem(OWNER)) {
        localStorage.removeItem(OWNER)
        replaceSaved({ collection: [], folders: [] })
      }
      ready.current = null
      return
    }
    if (ready.current === me.id) return
    let live = true
    let timer: ReturnType<typeof setTimeout> | undefined
    const push = () => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        fetch("/api/me/data", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(readSaved()) }).catch(() => {})
      }, 600)
    }
    ;(async () => {
      const r = await fetch("/api/me/data", { cache: "no-store" }).catch(() => null)
      if (!live || !r?.ok) return
      const server = (await r.json()) as ReturnType<typeof readSaved>
      const owner = localStorage.getItem(OWNER)
      if (owner === me.id) replaceSaved(server)
      else {
        // First time on this device for this account: what was saved here joins it.
        const merged = owner ? server : mergeSaved(server, readSaved())
        replaceSaved(merged)
        localStorage.setItem(OWNER, me.id)
        if (merged.collection.length !== server.collection.length || merged.folders.length !== server.folders.length) push()
      }
      ready.current = me.id
      // The part they tried to save before signing in.
      try {
        const pending = JSON.parse(sessionStorage.getItem(PENDING_SAVE) ?? "null") as { id: string; name: string } | null
        sessionStorage.removeItem(PENDING_SAVE)
        if (pending && !readSaved().collection.includes(pending.id)) {
          replaceSaved({ ...readSaved(), collection: [...readSaved().collection, pending.id] })
          toast(`Saved ${pending.name}`)
        }
      } catch {}
    })()
    const off = onSavedChange(() => ready.current === me.id && push())
    return () => {
      live = false
      off()
      // Flush a change made right before leaving.
      if (timer) {
        clearTimeout(timer)
        fetch("/api/me/data", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(readSaved()), keepalive: true }).catch(() => {})
      }
    }
  }, [me])

  // Theme: the account's choice wins on sign-in; a change here is saved to the account.
  const prefsApplied = useRef<string | null>(null)
  useEffect(() => {
    if (!me || prefsApplied.current === me.id) return
    prefsApplied.current = me.id
    if (me.prefs.theme) setThemeChoice(me.prefs.theme, { fromAccount: true })
    const { sounds, clickSounds, notifySound } = me.prefs
    const sound = Object.fromEntries(Object.entries({ sounds, clickSounds, notifySound }).filter(([, v]) => typeof v === "boolean"))
    if (Object.keys(sound).length) setSoundPrefs(sound)
    // This browser's notification subscription now belongs to the account.
    resendSubscription()
  }, [me])
  useEffect(() => {
    if (!me) return
    const onTheme = (e: Event) => {
      const d = (e as CustomEvent<{ choice: Prefs["theme"]; fromAccount: boolean }>).detail
      if (d.fromAccount) return
      fetch("/api/me/prefs", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ theme: d.choice }) }).catch(() => {})
    }
    window.addEventListener("kaaru-theme", onTheme)
    return () => window.removeEventListener("kaaru-theme", onTheme)
  }, [me])

  // Page views, for the activity log.
  const pathname = usePathname()
  useEffect(() => {
    if (!me) return
    // The same page again within ten minutes isn't news; keep the log readable.
    try {
      const seen = JSON.parse(sessionStorage.getItem("kaaru-viewed") ?? "{}") as Record<string, number>
      if (Date.now() - (seen[pathname] ?? 0) < 10 * 60 * 1000) return
      seen[pathname] = Date.now()
      sessionStorage.setItem("kaaru-viewed", JSON.stringify(seen))
    } catch {}
    track("viewed", { path: pathname })
  }, [me, pathname])

  return null
}
