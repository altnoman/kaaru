"use client"

import * as stylex from "@stylexjs/stylex"
import { Copy01Icon } from "@hugeicons/core-free-icons"

import { toast } from "@/components/toast"
import { Button, Note } from "./form"

/** Shown once after signing up with only a passkey or an authenticator: the ID to sign in with. */
export function AccountId({ handle, onDone }: { handle: string; onDone: () => void }) {
  return (
    <>
      <div {...stylex.props(styles.box)}>
        <span {...stylex.props(styles.label)}>Your account ID</span>
        <span {...stylex.props(styles.handle)}>{handle}</span>
      </div>
      <Note>
        Keep it somewhere safe. With an authenticator, you sign in with this ID and a code. You can add an email, a phone number or a
        password later in your account.
      </Note>
      <Button
        kind="quiet"
        icon={Copy01Icon}
        data-sound="button"
        onClick={() => {
          navigator.clipboard?.writeText(handle).then(
            () => toast("Account ID copied"),
            () => toast("Couldn't copy. Select it and copy it yourself.", "error"),
          )
        }}
      >
        Copy account ID
      </Button>
      <Button onClick={onDone} data-sound="button">
        Continue
      </Button>
    </>
  )
}

const styles = stylex.create({
  box: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
    paddingBlock: 20,
    paddingInline: 16,
    borderRadius: 16,
    backgroundColor: "var(--k-fill)",
  },
  label: { fontSize: 13, color: "var(--k-muted)" },
  handle: { fontFamily: "var(--font-geist-mono), ui-monospace, monospace", fontSize: 28, letterSpacing: "0.08em", fontWeight: 500, userSelect: "all" },
})
