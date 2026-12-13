"use client"

import { useEffect, useRef, type ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon } from "@hugeicons/core-free-icons"

type Props = { open: boolean; onClose: () => void; title: string; children: ReactNode }

/** A bottom sheet on a native <dialog>: Esc, the scrim and the close button all dismiss it. */
export function Sheet({ open, onClose, title, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const d = ref.current
    if (!d) return
    if (open && !d.open) d.showModal()
    else if (!open && d.open) d.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
      {...stylex.props(styles.dialog)}
    >
      <div {...stylex.props(styles.panel)}>
        <div {...stylex.props(styles.head)}>
          <h2 {...stylex.props(styles.title)}>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" {...stylex.props(styles.close)}>
            <HugeiconsIcon icon={Cancel01Icon} size={18} strokeWidth={1.6} />
          </button>
        </div>
        <div {...stylex.props(styles.body)}>{children}</div>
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
    "::backdrop": { backgroundColor: "var(--k-scrim)" },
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
  body: { overflowY: "auto", minHeight: 0, paddingInline: 12, paddingBottom: "max(20px, env(safe-area-inset-bottom))" },
})
