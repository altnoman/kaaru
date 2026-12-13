"use client"

import * as stylex from "@stylexjs/stylex"

import type { ListItem, ListProps } from "../_contract"

type Weight = "strong" | "outline" | "soft"

/** State is shown by fill weight, never by traffic-light colors. */
const weightOf = (tone: ListItem["tone"]): Weight => (tone === "critical" ? "strong" : tone === "warning" ? "outline" : "soft")

/** The status word each tone carries in its pill. */
const LABEL: Record<NonNullable<ListItem["tone"]>, string> = {
  critical: "Urgent",
  warning: "Watch",
  neutral: "Open",
  positive: "Done",
}

/**
 * A plain log on hairline rows inside a white card. Each row leads with its context in small gray type
 * and a status pill at the end, then the item itself in full ink, then one more gray line for what
 * changed. The pill carries the state by weight alone: solid ink when it is urgent, an outline to
 * watch, a soft gray fill otherwise.
 */
export function List({ title, subtitle, items, action, onAction }: ListProps) {
  return (
    <section {...stylex.props(s.panel)}>
      <header {...stylex.props(s.panelHead)}>
        <div {...stylex.props(s.panelTitles)}>
          <h2 {...stylex.props(s.panelTitle)}>{title}</h2>
          <p {...stylex.props(s.panelSub)}>{subtitle}</p>
        </div>
        {action ? (
          <button type="button" onClick={onAction} {...stylex.props(s.link)}>
            {action}
          </button>
        ) : null}
      </header>
      <div {...stylex.props(s.pad)}>
        <ul aria-label={title} {...stylex.props(s.list)}>
          {items.map((it) => {
            const tone = it.tone ?? "neutral"
            return (
              <li key={it.id} {...stylex.props(s.item)}>
                <div {...stylex.props(s.top)}>
                  <span {...stylex.props(s.meta)}>{it.meta}</span>
                  <span {...stylex.props(s.tag, s[weightOf(tone)])}>{LABEL[tone]}</span>
                </div>
                <p {...stylex.props(s.text)}>{it.title}</p>
                {it.detail ? <span {...stylex.props(s.meta)}>{it.detail}</span> : null}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

const s = stylex.create({
  panel: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    boxSizing: "border-box",
    minWidth: 0,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E3E3E6",
    backgroundColor: "#FFFFFF",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  panelHead: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, paddingTop: 16, paddingInline: 16, paddingBottom: 12 },
  panelTitles: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  panelTitle: { margin: 0, fontSize: 15, fontWeight: 650, color: "#1C1C1F" },
  panelSub: { margin: 0, fontSize: 13, color: "#7A7A82" },
  link: {
    flexShrink: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    color: "#1C1C1F",
    textDecoration: "underline",
    textUnderlineOffset: 3,
    cursor: "pointer",
    borderRadius: 4,
    outline: { default: "none", ":focus-visible": "2px solid #1C1C1F" },
    outlineOffset: 3,
  },
  pad: { paddingTop: 0, paddingInline: 16, paddingBottom: 16, flexGrow: 1, display: "flex", flexDirection: "column" },
  list: { listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column" },
  item: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    paddingBlock: 12,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "#E3E3E6",
  },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 },
  meta: { fontSize: 12, color: "#7A7A82", fontVariantNumeric: "tabular-nums" },
  text: { margin: 0, fontSize: 14, lineHeight: 1.4 },
  tag: {
    flexShrink: 0,
    display: "inline-flex",
    alignItems: "center",
    height: 22,
    paddingInline: 8,
    boxSizing: "border-box",
    borderRadius: 999,
    fontSize: 12,
    fontWeight: 600,
    whiteSpace: "nowrap",
  },
  strong: { backgroundColor: "#1C1C1F", color: "#FFFFFF" },
  outline: { borderWidth: 1, borderStyle: "solid", borderColor: "#C9C9CF", color: "#4A4A50" },
  soft: { backgroundColor: "#E8E8EB", color: "#4A4A50" },
})
