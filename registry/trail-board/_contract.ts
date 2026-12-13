import type { IconSvgElement } from "@hugeicons/react"
import { Coins01Icon, CustomerService01Icon, RouterIcon, Tick02Icon, UserAdd01Icon } from "@hugeicons/core-free-icons"

/**
 * Every trail-board variant takes these props: one lane per row on a shared scale, with the row's value now,
 * its target, a trail of past values and a ring for how far along it is.
 */
export type TrailRow = {
  id: string
  name: string
  href?: string
  /** How far along the row is, like month 14 of 36. `label` sits inside the ring; `title` is read out and shown on hover. */
  ring: { value: number; max: number; label: string; title?: string }
  /** A short line under the name, like the main lever. `quiet` mutes it. */
  sub?: { label: string; icon?: IconSvgElement; quiet?: boolean }
  value: number
  target: number
  /** Past values, oldest first. */
  trail: number[]
  valueLabel: string
  gapLabel: string
  /** Rows that need attention get full color and a bold name. */
  attention?: boolean
}

export type TrailBoardProps = {
  title: string
  subtitle: string
  /** Scale labels; a faint grid line is drawn at each. */
  axis: { value: number; label: string }[]
  min: number
  max: number
  /** A note above the ring column, like "Ring: month of a 36-month ramp". */
  ringHint?: string
  /** The four-item key in the card header: trail, now, short of target, target. */
  legend?: { trail: string; now: string; short: string; target: string }
  rows: TrailRow[]
}

const pct = (v: number) => `${Math.round(v * 100)}%`
const pts = (v: number) => `${v > 0.005 ? "+" : ""}${Math.round(v * 100)} pts`
const row = (
  id: string,
  name: string,
  month: number,
  value: number,
  target: number,
  trail: number[],
  sub: TrailRow["sub"],
): TrailRow => ({
  id,
  name,
  href: `#${id}`,
  ring: { value: month, max: 36, label: String(month), title: `Month ${month} since launch` },
  sub,
  value,
  target,
  trail,
  valueLabel: pct(value),
  gapLabel: pts(value - target),
  attention: value - target < -0.03,
})

export const sample: TrailBoardProps = {
  title: "Markets against the adoption curve",
  subtitle: "Furthest behind first",
  axis: [0.5, 0.6, 0.7, 0.8].map((v) => ({ value: v, label: pct(v) })),
  min: 0.4,
  max: 0.9,
  ringHint: "Ring: month of a 36-month rollout",
  legend: { trail: "Last 6 months", now: "Now", short: "Short of target", target: "Target" },
  rows: [
    row("denver", "Denver", 14, 0.52, 0.66, [0.44, 0.46, 0.47, 0.49, 0.5, 0.51], { label: "Number porting", icon: RouterIcon }),
    row("tampa", "Tampa", 9, 0.47, 0.58, [0.42, 0.43, 0.44, 0.45, 0.46, 0.46], { label: "Agent hiring", icon: UserAdd01Icon }),
    row("boise", "Boise", 22, 0.66, 0.74, [0.58, 0.6, 0.62, 0.63, 0.64, 0.65], { label: "Pricing", icon: Coins01Icon }),
    row("austin", "Austin", 18, 0.69, 0.71, [0.6, 0.62, 0.64, 0.66, 0.67, 0.68], { label: "Support queue", icon: CustomerService01Icon }),
    row("raleigh", "Raleigh", 27, 0.78, 0.77, [0.72, 0.73, 0.75, 0.76, 0.77, 0.77], { label: "Hold course", icon: Tick02Icon, quiet: true }),
    row("omaha", "Omaha", 31, 0.82, 0.79, [0.77, 0.78, 0.79, 0.8, 0.81, 0.81], { label: "Hold course", icon: Tick02Icon, quiet: true }),
  ],
}
