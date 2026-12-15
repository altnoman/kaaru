import type { ReactNode } from "react"

/**
 * Every tooltip variant takes these props: a small label that names its trigger on hover and
 * keyboard focus. The trigger is the children; it keeps its own accessible name.
 */
export type TooltipProps = {
  label: string
  /** A quieter second part, e.g. the nav group: "Numbers · Build". */
  detail?: string
  children: ReactNode
  /** Where the label sits. Defaults to "bottom". */
  placement?: "bottom" | "top"
  /** Keep it shown, e.g. for a walkthrough. */
  open?: boolean
}

export const sample = {
  label: "Numbers",
  detail: "Build",
}
