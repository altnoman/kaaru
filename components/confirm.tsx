"use client"

import { useEffect, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"

const PHONE = "@media (max-width: 639px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"

type Ask = {
  title: string
  body?: string
  /** The button that does it, named for what it does ("Remove all"), never "OK". */
  confirm: string
  cancel?: string
}

type Pending = Ask & { resolve: (yes: boolean) => void }
const listeners = new Set<(p: Pending) => void>()

/**
 * Asks before something that can't be undone, in a modal: the page stops, the question is the
 * only thing in focus, and the safe answer has the focus. Resolves true only on the confirm button.
 * Anything with an Undo doesn't need this; a toast with Undo is lighter.
 */
export function confirmAction(ask: Ask): Promise<boolean> {
  return new Promise((resolve) => {
    if (!listeners.size) return resolve(window.confirm(ask.title))
    listeners.forEach((l) => l({ ...ask, resolve }))
  })
}

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(8px) scale(0.98)" },
  to: { opacity: 1, transform: "none" },
})

/** Where confirmations open. A native modal dialog: top layer, focus held inside, Esc cancels. */
export function ConfirmHost() {
  const [ask, setAsk] = useState<Pending | null>(null)
  const ref = useRef<HTMLDialogElement>(null)
  const keep = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const on = (p: Pending) => setAsk(p)
    listeners.add(on)
    return () => {
      listeners.delete(on)
    }
  }, [])

  useEffect(() => {
    const d = ref.current
    if (!d || !ask) return
    if (!d.open) d.showModal()
    // The safe answer takes the focus, so Enter on a reflex keeps things.
    keep.current?.focus()
  }, [ask])

  const answer = (yes: boolean) => {
    ask?.resolve(yes)
    setAsk(null)
    ref.current?.close()
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      aria-describedby={ask?.body ? "confirm-body" : undefined}
      // Esc: the browser closes just this dialog; the answer is no.
      onCancel={() => {
        ask?.resolve(false)
        setAsk(null)
      }}
      // A click on the dimmed backdrop (the dialog box itself, outside the panel) cancels.
      onClick={(e) => e.target === e.currentTarget && answer(false)}
      {...stylex.props(styles.dialog)}
    >
      {ask ? (
        <div {...stylex.props(styles.panel)}>
          <h2 id="confirm-title" {...stylex.props(styles.title)}>
            {ask.title}
          </h2>
          {ask.body ? (
            <p id="confirm-body" {...stylex.props(styles.body)}>
              {ask.body}
            </p>
          ) : null}
          <div {...stylex.props(styles.actions)}>
            <button ref={keep} type="button" onClick={() => answer(false)} {...stylex.props(styles.button, styles.cancel)}>
              {ask.cancel ?? "Cancel"}
            </button>
            <button type="button" onClick={() => answer(true)} {...stylex.props(styles.button, styles.go)}>
              {ask.confirm}
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  )
}

const styles = stylex.create({
  dialog: {
    width: { default: 400, [PHONE]: "calc(100vw - 32px)" },
    maxWidth: "calc(100vw - 32px)",
    padding: 0,
    margin: "auto",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 20,
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-text)",
    overflow: "visible",
    animationName: { default: rise, [REDUCED]: "none" },
    animationDuration: "200ms",
    animationTimingFunction: "cubic-bezier(0.32, 0.72, 0, 1)",
    "::backdrop": { backgroundColor: "var(--k-scrim)" },
  },
  panel: { display: "flex", flexDirection: "column", gap: 8, padding: 24 },
  title: { margin: 0, fontSize: 18, fontWeight: 500, lineHeight: "24px", textWrap: "balance" },
  body: { margin: 0, fontSize: 14, lineHeight: "21px", color: "var(--k-muted)", textWrap: "pretty" },
  actions: {
    display: "flex",
    flexDirection: { default: "row", [PHONE]: "column-reverse" },
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 16,
  },
  button: {
    height: 40,
    paddingInline: 18,
    borderWidth: 0,
    borderRadius: 999,
    font: "inherit",
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
    ":focus-visible": { outline: "2px solid var(--k-focus)", outlineOffset: 2 },
  },
  cancel: { backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" }, color: "var(--k-text)" },
  go: { backgroundColor: "var(--k-text)", color: "var(--k-canvas)" },
})
