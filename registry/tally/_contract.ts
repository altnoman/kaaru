/** Every tally variant takes these props: one square per item, filled by its status, with counts and one call to action. */
export type TallyStatus = {
  id: string
  label: string
  /** The count written under the squares. Counted from `items` when left out. */
  count?: string
  /** How the status fills its squares. Defaults by order: solid, outline, alert. */
  style?: "solid" | "outline" | "alert"
}

export type TallyItem = {
  id: string
  /** The `id` of one of `statuses`. */
  status: string
  /** Shown when the square is hovered. */
  title: string
}

export type TallyProps = {
  title: string
  subtitle: string
  headline?: string
  detail?: string
  items: TallyItem[]
  /** In the order the squares are grouped. */
  statuses: TallyStatus[]
  cta?: { label: string; href?: string }
  onCta?: () => void
}

export const sample: TallyProps = {
  title: "Fixes so far",
  subtitle: "Every logged network fix and what it did",
  headline: "9 fixes",
  detail: "5 moved their number",
  items: [
    { id: "F-218", status: "working", title: "F-218 · Add a second SIP trunk for the evening peak" },
    { id: "F-217", status: "working", title: "F-217 · Reroute international calls through the backup carrier" },
    { id: "F-215", status: "done", title: "F-215 · Raise the queue callback limit to 40" },
    { id: "F-212", status: "noEffect", title: "F-212 · Move the west coast IVR to the new media server" },
    { id: "F-209", status: "done", title: "F-209 · Weekend overflow to the partner contact center" },
    { id: "F-204", status: "done", title: "F-204 · Fix the codec mismatch on desk phones" },
    { id: "F-201", status: "done", title: "F-201 · Turn on jitter buffers for remote agents" },
    { id: "F-198", status: "working", title: "F-198 · Port the last 600 numbers off the old carrier" },
    { id: "F-193", status: "done", title: "F-193 · Retire the legacy voicemail box" },
  ],
  statuses: [
    { id: "done", label: "Moved the number", style: "solid" },
    { id: "working", label: "Running", style: "outline" },
    { id: "noEffect", label: "No effect", style: "alert" },
  ],
  cta: { label: "Re-plan F-212 on the west coast", href: "#fixes" },
}
