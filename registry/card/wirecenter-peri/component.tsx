"use client"

import { useId } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

import type { CardProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/** Spend's periwinkle tile at night, as a lavender tint over the photo with a glow top right. No edge. */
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
    backgroundColor: "rgba(205,210,250,.16)",
    backgroundImage:
      "radial-gradient(46% 42% at 100% 0%, rgba(185,188,235,.22) 0%, transparent 100%), linear-gradient(160deg, rgba(205,210,250,.16) 0%, rgba(205,210,250,.10) 75%, rgba(205,210,250,.16) 100%)",
    color: "#FFFFFF",
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minWidth: 0 },
  titles: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.3, color: "inherit", letterSpacing: "-0.005em" },
  lede: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "rgba(255,255,255,.85)" },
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
    color: "#FFFFFF",
    whiteSpace: "nowrap",
    textDecorationLine: { default: "none", ":hover": "underline" },
    textUnderlineOffset: 3,
    outlineColor: "#FFFFFF",
    outlineOffset: 2,
  },
})
