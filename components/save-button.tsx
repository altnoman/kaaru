"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Bookmark01Icon, BookmarkCheck01Icon } from "@hugeicons/core-free-icons"

import { accountNow, refreshAccount, signInHref, track } from "@/lib/account"
import { openCollection, useCollection } from "@/lib/collection"
import { toast } from "./toast"

/** A part someone tried to save while signed out; it's saved once they sign in. */
export const PENDING_SAVE = "kaaru-pending-save"

type Props = { id: string; name: string; variant?: "tile" | "pill" }

/** Adds a component to, or takes it out of, the visitor's collection. */
export function SaveButton({ id, name, variant = "tile" }: Props) {
  const { has, toggle } = useCollection()
  const saved = has(id)
  return (
    <button
      type="button"
      aria-pressed={saved}
      data-sound={saved ? "delete" : "save"}
      data-tip={variant === "tile" ? (saved ? "Remove from collection" : "Save to collection") : undefined}
      aria-label={variant === "tile" ? (saved ? `Remove ${name} from your collection` : `Save ${name} to your collection`) : undefined}
      onClick={async (e) => {
        e.preventDefault()
        e.stopPropagation()
        // Saving lives in an account: signed out, it asks to sign in and saves the part after.
        if (accountNow() === undefined) await refreshAccount()
        if (accountNow() === undefined) {
          toast("Couldn't reach Kaaru to save that. Check your connection and try again.", "error", undefined, "save-offline")
          return
        }
        if (!accountNow()) {
          try {
            sessionStorage.setItem(PENDING_SAVE, JSON.stringify({ id, name }))
          } catch {}
          toast(`Sign in to save ${name}`, "done", { label: "Sign in", run: () => location.assign(signInHref()) }, "sign-in-to-save")
          return
        }
        toggle(id)
        track(saved ? "unsaved" : "saved", { id })
        if (saved) toast(`Removed ${name} from your collection`, "done", undefined, `part:${id}`)
        else toast(`Saved ${name}`, "done", { label: "Add to folder", run: () => openCollection(id) }, `part:${id}`)
      }}
      {...stylex.props(variant === "tile" ? styles.tile : styles.pill, variant === "tile" && saved && styles.tileSaved)}
    >
      <HugeiconsIcon icon={saved ? BookmarkCheck01Icon : Bookmark01Icon} size={variant === "tile" ? 17 : 16} strokeWidth={1.6} />
      {variant === "pill" ? <span>{saved ? "Saved" : "Save"}</span> : null}
    </button>
  )
}

const HOVER = "@media (hover: hover)"

const styles = stylex.create({
  // Sits over the preview's corner. On hover screens it shows on hover or focus, and always once
  // saved; on touch screens it always shows.
  tile: {
    position: "absolute",
    top: 10,
    right: 10,
    zIndex: 2,
    display: "inline-grid",
    placeItems: "center",
    width: 36,
    height: 36,
    padding: 0,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line)",
    borderRadius: 999,
    backgroundColor: { default: "var(--k-canvas)", ":hover": "var(--k-fill)" },
    color: "var(--k-text)",
    cursor: "pointer",
    opacity: {
      default: 1,
      [HOVER]: { default: 0, [stylex.when.ancestor(":hover")]: 1, ":focus-visible": 1 },
    },
    transitionProperty: "opacity, background-color",
    transitionDuration: "140ms",
  },
  tileSaved: { opacity: 1, backgroundColor: { default: "var(--k-text)", ":hover": "var(--k-text)" }, color: "var(--k-canvas)", borderColor: "var(--k-text)" },
  pill: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 36,
    paddingInline: 14,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
  },
})
