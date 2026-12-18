"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import { Listbox, type ListGroup, type ListOption } from "./listbox"

export type Option = { value: string; label: string; count: number }
export type OptionGroup = { label: string; options: Option[] }

const ALL = "all"

/**
 * A pill that opens Kaaru's own list, not the browser's or the phone's: arrow keys, type-to-find,
 * Enter and Esc all work. A chosen value tints the pill.
 */
export function FilterSelect({
  label,
  allLabel,
  total,
  value,
  onChange,
  options,
  groups,
  search,
  keepEmpty,
  labelOffPhone,
}: {
  label: string
  allLabel: string
  total: number
  value: string
  onChange: (v: string) => void
  options?: Option[]
  groups?: OptionGroup[]
  /** Placeholder of a search field at the top of the list. */
  search?: string
  /** Leave options with a zero count choosable, as for an empty folder. */
  keepEmpty?: boolean
  /** Drop the label on phones, where the row needs the room and the value says enough. */
  labelOffPhone?: boolean
}) {
  const on = value !== ALL
  const toList = (o: Option): ListOption => ({ ...o, disabled: !keepEmpty && !o.count && o.value !== value })
  const list: ListGroup[] = [
    { options: [{ value: ALL, label: allLabel, count: total }, ...(options ?? []).map(toList)] },
    ...(groups ?? []).map((g) => ({ label: g.label, options: g.options.map(toList) })),
  ]
  return (
    <Listbox label={label} value={value} onChange={onChange} groups={list} search={search} triggerStyle={[styles.pill, styles.selectPill, on && styles.pillOn]}>
      {({ open, selected }) => (
        <>
          <span aria-hidden {...stylex.props(styles.selectLabel, on && styles.selectLabelOn, labelOffPhone && styles.offPhone)}>
            {label}
          </span>
          <span {...stylex.props(styles.selectValue)}>{selected?.label ?? allLabel}</span>
          <span {...stylex.props(styles.count)}>{selected?.count ?? total}</span>
          <HugeiconsIcon icon={ArrowDown01Icon} size={14} strokeWidth={1.8} {...stylex.props(styles.chevron, open && styles.chevronOpen)} />
        </>
      )}
    </Listbox>
  )
}

/** A short row of toggle pills, for facets with two or three values. */
export function FilterPills({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  options: Option[]
}) {
  return (
    <div role="group" aria-label={label} {...stylex.props(styles.group)}>
      {options.map((o) => {
        const on = value === o.value
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            disabled={!o.count && !on}
            onClick={() => onChange(on ? ALL : o.value)}
            {...stylex.props(styles.pill, styles.toggle, on && styles.pillOn)}
          >
            {on ? <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2} /> : null}
            {o.label}
            <span {...stylex.props(styles.count)}>{o.count}</span>
          </button>
        )
      })}
    </div>
  )
}

/** 2, 3 or 4 previews per row. */
export function ColumnToggle({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div role="group" aria-label="Previews per row" {...stylex.props(styles.segment)}>
      {[2, 3, 4].map((n) => (
        <button
          key={n}
          type="button"
          aria-pressed={value === n}
          aria-label={`${n} per row`}
          data-tip=""
          onClick={() => onChange(n)}
          {...stylex.props(styles.segmentButton, value === n && styles.segmentOn)}
        >
          {n}
        </button>
      ))}
    </div>
  )
}

const styles = stylex.create({
  pill: {
    position: "relative",
    flexShrink: 0,
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 32,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-muted)",
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: "nowrap",
    transitionProperty: "background-color, color",
    transitionDuration: "120ms",
  },
  pillOn: { backgroundColor: { default: "var(--k-tint)", ":hover": "var(--k-tint)" }, color: "var(--k-text)" },
  selectPill: { paddingLeft: 14, paddingRight: 10, cursor: "pointer", maxWidth: "100%", minWidth: 0 },
  selectLabel: { color: "var(--k-faint)", flexShrink: 0 },
  offPhone: { display: { default: "inline", "@media (max-width: 639px)": "none" } },
  selectLabelOn: { color: "var(--k-muted)" },
  selectValue: { minWidth: 0, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis" },
  chevron: {
    flexShrink: 0,
    color: "var(--k-muted)",
    transitionProperty: "transform",
    transitionDuration: "150ms",
  },
  chevronOpen: { transform: "rotate(180deg)" },
  group: { display: "inline-flex", alignItems: "center", gap: 4, flexShrink: 0 },
  toggle: { paddingInline: 12, cursor: "pointer", ":disabled": { cursor: "default", opacity: 0.45 } },
  count: { fontWeight: 400, color: "var(--k-faint)", fontVariantNumeric: "tabular-nums" },
  segment: {
    display: "inline-flex",
    alignItems: "center",
    gap: 2,
    padding: 3,
    borderRadius: 999,
    backgroundColor: "var(--k-fill)",
  },
  segmentButton: {
    width: 36,
    height: 30,
    padding: 0,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
    borderRadius: 999,
    backgroundColor: "transparent",
    color: { default: "var(--k-faint)", ":hover": "var(--k-text)" },
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    fontVariantNumeric: "tabular-nums",
    cursor: "pointer",
    // Inside the track, which pads only 3px.
    outlineOffset: { default: null, ":focus-visible": -2 },
  },
  segmentOn: { backgroundColor: "var(--k-raised)", borderColor: "var(--k-line)", color: "var(--k-text)" },
})
