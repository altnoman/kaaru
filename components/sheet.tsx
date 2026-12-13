"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"

type Props = {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  /** The content handles its own scrolling (say, only a list scrolls), so the body doesn't. */
  contentScrolls?: boolean
}

// How long the sheet takes to rise or sink. The curve starts fast and settles softly, like a
// native bottom sheet.
const DURATION = 420
const EASE = "cubic-bezier(0.32, 0.72, 0, 1)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"

/**
 * A bottom sheet on a native <dialog>: Esc, the scrim and the close button all dismiss it. It
 * rises from the bottom edge as it opens and sinks back before the dialog actually closes.
 */
export function Sheet({ open, onClose, title, children, contentScrolls = false }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open) {
      if (!d.open) d.showModal()
      // Lay the sheet out below the screen first, so the change to "shown" animates. A forced
      // layout, not a frame callback, since frames don't run in a background tab.
      void d.offsetHeight
      setShown(true)
      return
    }
    setShown(false)
    if (!d.open) return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    // Close the dialog once the sheet has sunk out of view.
    const t = window.setTimeout(() => d.open && d.close(), reduced ? 0 : DURATION)
    return () => window.clearTimeout(t)
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={() => open && onClose()}
      onCancel={(e) => {
        // Esc: let the sheet sink first instead of the dialog vanishing at once.
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
      {...stylex.props(styles.dialog, shown && styles.shown)}
    >
      <div {...stylex.props(styles.panel)}>
        <div {...stylex.props(styles.head)}>
          <h2 {...stylex.props(styles.title)}>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" {...stylex.props(styles.close)}>
            <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={1.6} />
          </button>
        </div>
        <div {...stylex.props(styles.body, contentScrolls && styles.bodyContentScrolls)}>{children}</div>
      </div>
    </dialog>
  )
}

const styles = stylex.create({
  dialog: {
    width: "min(560px, 100vw)",
    maxWidth: "none",
    maxHeight: "86dvh",
    marginTop: "auto",
    marginBottom: 0,
    marginInline: "auto",
    padding: 0,
    borderWidth: 1,
    borderBottomWidth: 0,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-text)",
    overflow: "hidden",
    transform: { default: "translateY(100%)", [REDUCED]: "none" },
    opacity: { default: 1, [REDUCED]: 0 },
    transitionProperty: "transform, opacity",
    transitionDuration: { default: `${DURATION}ms`, [REDUCED]: "150ms" },
    transitionTimingFunction: EASE,
    willChange: "transform",
    "::backdrop": {
      backgroundColor: "var(--k-scrim)",
      opacity: 0,
      transitionProperty: "opacity",
      transitionDuration: { default: `${DURATION}ms`, [REDUCED]: "150ms" },
      transitionTimingFunction: "ease-out",
    },
  },
  shown: {
    transform: "translateY(0)",
    opacity: 1,
    "::backdrop": { opacity: 1 },
  },
  panel: { display: "flex", flexDirection: "column", maxHeight: "inherit", minHeight: 0 },
  head: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    flexShrink: 0,
    paddingBlock: 12,
    paddingInline: 20,
    paddingRight: 12,
  },
  title: { margin: 0, fontSize: 16, fontWeight: 500, letterSpacing: "-0.01em" },
  close: {
    display: "inline-grid",
    placeItems: "center",
    width: 36,
    height: 36,
    padding: 0,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    cursor: "pointer",
  },
  body: {
    overflowY: "auto",
    overscrollBehavior: "contain",
    minHeight: 0,
    paddingInline: 12,
    // Room for the first item's focus ring, which the scroller would otherwise cut flat.
    paddingTop: 4,
    paddingBottom: "max(20px, env(safe-area-inset-bottom))",
  },
  // The body only sizes the content to the sheet; a part of the content scrolls on its own.
  bodyContentScrolls: { overflowY: "hidden", display: "flex", flexDirection: "column" },
})
