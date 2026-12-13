"use client"

import * as stylex from "@stylexjs/stylex"

import type { CardProps } from "../_contract"

/**
 * A white card on one gray hairline with 14px corners: a 15px semibold title over a muted 13px
 * subtitle, and the corner action as a small gray filled button.
 */
export function Card({ title, subtitle, action, onAction, children }: CardProps) {
  return (
    <section {...stylex.props(styles.panel)}>
      <header {...stylex.props(styles.head)}>
        <div {...stylex.props(styles.titles)}>
          <h2 {...stylex.props(styles.title)}>{title}</h2>
          <p {...stylex.props(styles.sub)}>{subtitle}</p>
        </div>
        {action ? (
          <button type="button" onClick={onAction} {...stylex.props(styles.btn)}>
            {action}
          </button>
        ) : null}
      </header>
      <div {...stylex.props(styles.body)}>{children}</div>
    </section>
  )
}

const styles = stylex.create({
  panel: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    width: "100%",
    minWidth: 0,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E3E3E6",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, paddingTop: 16, paddingInline: 16, paddingBottom: 12 },
  titles: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 650, lineHeight: 1.3 },
  sub: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#7A7A82" },
  btn: {
    flexShrink: 0,
    height: 34,
    paddingBlock: 0,
    paddingInline: 12,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: { default: "#E8E8EB", ":hover": "#E3E3E6" },
    color: "#1C1C1F",
    font: "inherit",
    fontSize: 13,
    fontWeight: 600,
    whiteSpace: "nowrap",
    cursor: "pointer",
    outlineColor: "#1C1C1F",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  body: { display: "flex", flexDirection: "column", flexGrow: 1, paddingTop: 0, paddingInline: 16, paddingBottom: 16 },
})
