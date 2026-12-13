"use client"

import * as stylex from "@stylexjs/stylex"

import type { ListItem, ListProps } from "../_contract"

type Weight = "strong" | "outline" | "soft"

/** State is shown by fill weight, never by traffic-light colors. */
const weightOf = (tone: ListItem["tone"]): Weight => (tone === "critical" ? "strong" : tone === "warning" ? "outline" : "soft")

/**
 * A plain feed on hairline rows. Each row leads with its context in small gray type and a pill on the end
 * for its figure, then the item itself in full ink. The pill carries the state by weight alone: solid ink
 * when it is critical, an outline to watch, a soft gray fill otherwise. A row's own action sits under the
 * pill as a small gray button, or the red one when the row is critical.
 */
export function List({ title, subtitle, items, action, onAction, onItemAction }: ListProps) {
  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          <p {...stylex.props(s.subtitle)}>{subtitle}</p>
        </div>
        {action ? (
          <button type="button" onClick={onAction} {...stylex.props(s.link)}>
            {action}
          </button>
        ) : null}
      </header>
      <ul aria-label={title} {...stylex.props(s.list)}>
        {items.map((it, i) => {
          const weight = weightOf(it.tone)
          return (
            <li key={it.id} {...stylex.props(s.item, i === items.length - 1 && s.last)}>
              <div {...stylex.props(s.top)}>
                <span {...stylex.props(s.meta)}>{it.meta}</span>
                {it.value ? <span {...stylex.props(s.tag, s[weight])}>{it.value}</span> : null}
              </div>
              <div {...stylex.props(s.main)}>
                <p {...stylex.props(s.text)}>{it.title}</p>
                {it.action ? (
                  <button
                    type="button"
                    onClick={() => onItemAction?.(it.id)}
                    aria-label={`${it.action}: ${it.title}`}
                    {...stylex.props(s.btn, it.tone === "critical" && s.btnPrimary)}
                  >
                    {it.action}
                  </button>
                ) : null}
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

const s = stylex.create({
  card: {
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
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, paddingTop: 16, paddingInline: 16, paddingBottom: 4 },
  titles: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 650, lineHeight: 1.3, color: "#1C1C1F" },
  subtitle: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#7A7A82" },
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
  list: { listStyle: "none", margin: 0, paddingTop: 0, paddingInline: 16, paddingBottom: 4, display: "flex", flexDirection: "column" },
  item: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    paddingBlock: 12,
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "#E3E3E6",
  },
  last: { borderBottomWidth: 0 },
  top: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, minWidth: 0 },
  meta: { fontSize: 12, color: "#7A7A82", fontVariantNumeric: "tabular-nums", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  main: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, minWidth: 0 },
  text: { margin: 0, fontSize: 14, lineHeight: 1.4, color: "#1C1C1F", minWidth: 0 },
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
    fontVariantNumeric: "tabular-nums",
  },
  strong: { backgroundColor: "#1C1C1F", color: "#FFFFFF" },
  outline: { borderWidth: 1, borderStyle: "solid", borderColor: "#C9C9CF", color: "#4A4A50" },
  soft: { backgroundColor: "#E8E8EB", color: "#4A4A50" },
  btn: {
    flexShrink: 0,
    height: 30,
    paddingInline: 12,
    borderWidth: 0,
    borderRadius: 10,
    font: "inherit",
    fontSize: 13,
    fontWeight: 600,
    whiteSpace: "nowrap",
    cursor: "pointer",
    color: "#1C1C1F",
    backgroundColor: { default: "#E8E8EB", ":hover": "#E3E3E6" },
    outline: { default: "none", ":focus-visible": "2px solid #1C1C1F" },
    outlineOffset: 2,
  },
  btnPrimary: { color: "#FFFFFF", backgroundColor: { default: "#D9101E", ":hover": "#C8101C" } },
})
