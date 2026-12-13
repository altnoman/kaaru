"use client"

import * as stylex from "@stylexjs/stylex"

import type { VerdictProps } from "../_contract"

const PHONE = "@media (max-width: 767px)"

/**
 * The verdict as the page's own header, with no frame: the answer set as a 26px semibold title, the
 * reason in one softer line under it, and the one recommended action in red at the end with a quiet
 * text link beside it. The eyebrow sits small and muted by the action. On phones it all stacks.
 */
export function Verdict({ eyebrow, headline, body, action, altAction, onAction, onAltAction }: VerdictProps) {
  return (
    <section {...stylex.props(styles.head)}>
      <h2 {...stylex.props(styles.title)}>{headline}</h2>
      {eyebrow ? <span {...stylex.props(styles.meta)}>{eyebrow}</span> : null}
      {action || altAction ? (
        <div {...stylex.props(styles.actions)}>
          {altAction ? (
            <button type="button" onClick={onAltAction} {...stylex.props(styles.focus, styles.alt)}>
              {altAction}
            </button>
          ) : null}
          {action ? (
            <button type="button" onClick={onAction} {...stylex.props(styles.focus, styles.primary)}>
              {action}
            </button>
          ) : null}
        </div>
      ) : null}
      {body ? <p {...stylex.props(styles.lede)}>{body}</p> : null}
    </section>
  )
}

const styles = stylex.create({
  head: {
    boxSizing: "border-box",
    display: "grid",
    alignItems: "center",
    columnGap: 16,
    rowGap: 6,
    width: "100%",
    paddingTop: { default: 24, [PHONE]: 8 },
    paddingInline: 16,
    paddingBottom: 16,
    gridTemplateColumns: { default: "minmax(0, 1fr) auto auto", [PHONE]: "minmax(0, 1fr)" },
    gridTemplateAreas: { default: '"title meta action" "lede meta action"', [PHONE]: '"meta" "title" "lede" "action"' },
    backgroundColor: "#FFFFFF",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  title: {
    gridArea: "title",
    margin: 0,
    fontSize: { default: 26, [PHONE]: 30 },
    fontWeight: { default: 600, [PHONE]: 700 },
    lineHeight: 1.15,
    letterSpacing: "-0.02em",
    textWrap: "balance",
    minWidth: 0,
  },
  meta: { gridArea: "meta", fontSize: 12, color: "#7A7A82", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  lede: { gridArea: "lede", margin: 0, fontSize: 15, lineHeight: 1.5, color: "#4A4A50", textWrap: "pretty" },
  actions: {
    gridArea: "action",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: { default: "flex-end", [PHONE]: "flex-start" },
    gap: 12,
    marginTop: { default: 0, [PHONE]: 8 },
  },
  focus: {
    font: "inherit",
    cursor: "pointer",
    outlineColor: "#1C1C1F",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  primary: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    height: 34,
    paddingBlock: 0,
    paddingInline: 14,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: { default: "#D9101E", ":hover": "#C8101C" },
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: 600,
    whiteSpace: "nowrap",
  },
  alt: {
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: { default: "#7A7A82", ":hover": "#1C1C1F" },
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: "nowrap",
    textDecoration: "underline",
    textUnderlineOffset: 3,
    textDecorationColor: "#C9C9CF",
  },
})
