/** Every dialog variant takes these props. */
export type DialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string
  confirmLabel: string
  cancelLabel?: string
  tone?: "default" | "critical"
  onConfirm?: () => void
  /**
   * "modal" (default) uses the native <dialog> top layer.
   * "inline" renders the panel in place, for previews and docs.
   */
  presentation?: "modal" | "inline"
  /** What happens if confirmed, one line each, drawn as a list under the description. */
  points?: string[]
}

export const sample: Omit<DialogProps, "open" | "onOpenChange"> = {
  title: "Release +1 415 555 0142?",
  description: "Calls to this number stop ringing right away. Numbers you release can be taken by someone else and may not come back.",
  confirmLabel: "Release number",
  cancelLabel: "Keep number",
  tone: "critical",
}
