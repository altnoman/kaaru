"use client"

import { useId } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

import type { CardProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/** The white panel at night: a 14% white wash over the photo, blurred, with one hairline. */
export function Card({ title, subtitle, action, onAction, children }: CardProps) {
  const id = useId()
  return (
    <section aria-labelledby={id} {...stylex.props(styles.card)}>
      <header {...stylex.props(styles.head)}>
        <div {...stylex.props(styles.titles)}>
          <h2 id={id} {...stylex.props(styles.title)}>
            {title}
          </h2>
          <p {...stylex.props(styles.lede)}>{subtitle}</p>
        </div>
        {action ? (
          <div {...stylex.props(styles.tools)}>
            <button type="button" onClick={onAction} {...stylex.props(styles.link)}>
              {action}
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={14} strokeWidth={1.6} aria-hidden />
            </button>
          </div>
        ) : null}
      </header>
      {children}
    </section>
  )
}

const styles = stylex.create({
  card: {
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: 16,
    minWidth: 0,
    flexGrow: 1,
    boxSizing: "border-box",
    padding: { default: 20, [PHONE]: 18 },
    borderRadius: { default: 28, [PHONE]: 22 },
    overflow: "hidden",
    isolation: "isolate",
    backdropFilter: "blur(32px)",
    WebkitBackdropFilter: "blur(32px)",
    fontFamily: "inherit",
    backgroundColor: "rgba(255,255,255,.14)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,.14)",
    color: "#F3F5F6",
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minWidth: 0 },
  titles: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.3, color: "#F3F5F6", letterSpacing: "-0.005em" },
  lede: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#B7C0BB" },
  tools: { display: "flex", alignItems: "center", gap: 6, flexShrink: 0 },
  link: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    minHeight: 32,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    font: "inherit",
    fontSize: 13,
    fontWeight: 600,
    color: "#F3F5F6",
    whiteSpace: "nowrap",
    textDecorationLine: { default: "none", ":hover": "underline" },
    textUnderlineOffset: 3,
    outlineColor: "#FFFFFF",
    outlineOffset: 2,
  },
})
