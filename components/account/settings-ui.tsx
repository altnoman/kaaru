"use client"

import type { ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"

const PHONE = "@media (max-width: 639px)"
const focusRing = { outline: "2px solid var(--k-focus)", outlineOffset: 2 }

/** One block of the account page: a title, a line on what it's for, then its rows. */
export function Section({ id, title, subtitle, children, side }: { id?: string; title: string; subtitle: string; children: ReactNode; side?: ReactNode }) {
  return (
    <section id={id} aria-labelledby={id ? `${id}-t` : undefined} {...stylex.props(s.section)}>
      <div {...stylex.props(s.head)}>
        <div {...stylex.props(s.headText)}>
          <h2 id={id ? `${id}-t` : undefined} {...stylex.props(s.title)}>
            {title}
          </h2>
          <p {...stylex.props(s.subtitle)}>{subtitle}</p>
        </div>
        {side}
      </div>
      <div {...stylex.props(s.body)}>{children}</div>
    </section>
  )
}

/** A setting: what it is and its current state on the left, what you can do on the right. */
export function Row({ title, value, actions, children }: { title: string; value?: ReactNode; actions?: ReactNode; children?: ReactNode }) {
  return (
    <div {...stylex.props(s.row)}>
      <div {...stylex.props(s.rowMain)}>
        <div {...stylex.props(s.rowText)}>
          <span {...stylex.props(s.rowTitle)}>{title}</span>
          {value ? <span {...stylex.props(s.rowValue)}>{value}</span> : null}
        </div>
        {actions ? <div {...stylex.props(s.actions)}>{actions}</div> : null}
      </div>
      {children ? <div {...stylex.props(s.rowMore)}>{children}</div> : null}
    </div>
  )
}

/** A small pill button for row actions. */
export function SmallButton({ children, kind = "quiet", ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: "quiet" | "primary" | "plain" }) {
  return (
    <button type="button" data-sound="button" {...rest} {...stylex.props(s.small, kind === "primary" ? s.smallPrimary : kind === "plain" ? s.smallPlain : s.smallQuiet)}>
      {children}
    </button>
  )
}

/** An on/off switch with its label and a line about it. */
export function Switch({ label, hint, checked, onChange, disabled }: { label: string; hint?: ReactNode; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <label {...stylex.props(s.switchRow, disabled && s.disabled)}>
      <span {...stylex.props(s.rowText)}>
        <span {...stylex.props(s.rowTitle)}>{label}</span>
        {hint ? <span {...stylex.props(s.rowValue)}>{hint}</span> : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        data-sound="toggle"
        onClick={() => onChange(!checked)}
        {...stylex.props(s.track, checked && s.trackOn)}
      >
        <span {...stylex.props(s.knob, checked && s.knobOn)} />
      </button>
    </label>
  )
}

export const s = stylex.create({
  section: {
    display: "flex",
    flexDirection: "column",
    gap: 20,
    paddingTop: 32,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "var(--k-line)",
    scrollMarginTop: 88,
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap" },
  headText: { display: "flex", flexDirection: "column", gap: 4, minWidth: 0, maxWidth: 560 },
  title: { margin: 0, fontSize: 20, lineHeight: "28px", fontWeight: 500, letterSpacing: "-0.01em" },
  subtitle: { margin: 0, fontSize: 14, lineHeight: "21px", color: "var(--k-muted)", textWrap: "pretty" },
  body: { display: "flex", flexDirection: "column" },
  row: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
    paddingBlock: 16,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "var(--k-line)",
  },
  rowMain: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: { default: "nowrap", [PHONE]: "wrap" } },
  rowText: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  rowTitle: { fontSize: 15, lineHeight: "22px", fontWeight: 500 },
  rowValue: { fontSize: 14, lineHeight: "20px", color: "var(--k-muted)", overflowWrap: "anywhere" },
  actions: { display: "flex", alignItems: "center", gap: 8, flexShrink: 0, flexWrap: "wrap" },
  rowMore: { display: "flex", flexDirection: "column", gap: 14, maxWidth: 440 },
  small: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 34,
    paddingInline: 14,
    borderWidth: 0,
    borderRadius: 999,
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: "nowrap",
    cursor: { default: "pointer", ":disabled": "default" },
    opacity: { default: 1, ":disabled": 0.55 },
    ":focus-visible": focusRing,
  },
  smallQuiet: { backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" }, color: "var(--k-text)" },
  smallPrimary: { backgroundColor: "var(--k-text)", color: "var(--k-canvas)" },
  smallPlain: { backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" }, color: "var(--k-muted)" },
  switchRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
    paddingBlock: 14,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "var(--k-line)",
    cursor: "pointer",
  },
  disabled: { opacity: 0.55, cursor: "default" },
  track: {
    position: "relative",
    flexShrink: 0,
    width: 40,
    height: 24,
    padding: 0,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: "var(--k-line-strong)",
    cursor: "inherit",
    transitionProperty: "background-color",
    transitionDuration: "160ms",
    ":focus-visible": focusRing,
  },
  trackOn: { backgroundColor: "var(--k-text)" },
  knob: {
    position: "absolute",
    top: 3,
    left: 3,
    width: 18,
    height: 18,
    borderRadius: 999,
    backgroundColor: "var(--k-canvas)",
    transitionProperty: "transform",
    transitionDuration: "160ms",
    transitionTimingFunction: "cubic-bezier(0.32, 0.72, 0, 1)",
  },
  knobOn: { transform: "translateX(16px)" },
})
