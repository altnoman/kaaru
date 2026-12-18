"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import { track } from "@/lib/account"
import { toast } from "./toast"

type Props = {
  text: string
  label: string
  done?: string
  variant?: "quiet" | "solid"
  /** What the toast says once it's copied. */
  toastMessage?: string
  /** On phones show only the icon, as in a crowded toolbar row; the label stays its name. */
  iconOnPhone?: boolean
}

const PHONE = "@media (max-width: 639px)"

export function CopyButton({ text, label, done = "Copied", variant = "quiet", toastMessage = "Copied to clipboard", iconOnPhone }: Props) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      toast(toastMessage)
      track("copied", { what: (label ?? text).slice(0, 80) })
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
      toast("Couldn't copy. Select the text instead.", "error")
    }
  }
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={iconOnPhone ? (copied ? done : label) : undefined}
      {...stylex.props(styles.button, variant === "solid" && styles.solid, iconOnPhone && styles.iconOnPhone)}
    >
      <HugeiconsIcon icon={copied ? Tick02Icon : Copy01Icon} size={16} strokeWidth={1.6} />
      <span aria-live="polite" {...stylex.props(iconOnPhone && styles.phoneHidden)}>
        {copied ? done : label}
      </span>
    </button>
  )
}

const styles = stylex.create({
  // 32px on phones, the size of the other icon buttons in a toolbar row.
  iconOnPhone: { width: { default: "auto", [PHONE]: 32 }, height: { default: 36, [PHONE]: 32 }, paddingInline: { default: 14, [PHONE]: 0 }, justifyContent: "center" },
  phoneHidden: { display: { default: "inline", [PHONE]: "none" } },
  button: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    flexShrink: 0,
    height: 36,
    paddingInline: 14,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: "nowrap",
    cursor: "pointer",
    transitionProperty: "background-color",
    transitionDuration: "120ms",
  },
  solid: {
    backgroundColor: { default: "var(--k-text)", ":hover": "var(--k-text)" },
    color: "var(--k-canvas)",
  },
})
