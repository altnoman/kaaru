"use client"

import * as stylex from "@stylexjs/stylex"

import type { HeaderProps } from "../_contract"

const PHONE = "@media (max-width: 767px)"

/**
 * A two-line page header with no frame: a 26px semibold title with the one recommended action in red
 * at its end, then one muted line under it. The trail above the title is small and quiet. On phones
 * the title grows to a bold 30px and the action drops below the line.
 */
export function Header({ title, subtitle, breadcrumb, actions, onAction }: HeaderProps) {
  const action = actions?.find((a) => a.primary) ?? actions?.[0]
  return (
    <header {...stylex.props(styles.head)}>
      {breadcrumb?.length ? (
        <nav aria-label="Breadcrumb" {...stylex.props(styles.trail)}>
          {breadcrumb.map((b, i) => (
            <span key={`${b}-${i}`} aria-current={i === breadcrumb.length - 1 ? "page" : undefined} {...stylex.props(styles.crumb)}>
              {i > 0 ? <span aria-hidden {...stylex.props(styles.sep)}>/</span> : null}
              {b}
            </span>
          ))}
        </nav>
      ) : null}
      <h1 {...stylex.props(styles.title)}>{title}</h1>
      {action ? (
        <button type="button" onClick={() => onAction?.(action.id)} {...stylex.props(styles.primary)}>
          {action.label}
        </button>
      ) : null}
      {subtitle ? <p {...stylex.props(styles.lede)}>{subtitle}</p> : null}
    </header>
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
    gridTemplateColumns: { default: "minmax(0, 1fr) auto", [PHONE]: "minmax(0, 1fr)" },
    gridTemplateAreas: { default: '"trail trail" "title action" "lede action"', [PHONE]: '"trail" "title" "lede" "action"' },
    backgroundColor: "#FFFFFF",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  trail: { gridArea: "trail", display: "flex", flexWrap: "wrap", alignItems: "center", marginBottom: 4, fontSize: 13, color: "#7A7A82", minWidth: 0 },
  crumb: { display: "inline-flex", alignItems: "center" },
  sep: { paddingInline: 6, color: "#C9C9CF" },
  title: {
    gridArea: "title",
    margin: 0,
    fontSize: { default: 26, [PHONE]: 30 },
    fontWeight: { default: 600, [PHONE]: 700 },
    lineHeight: 1.15,
    letterSpacing: "-0.02em",
    minWidth: 0,
  },
  lede: { gridArea: "lede", margin: 0, fontSize: 14, lineHeight: 1.5, color: "#7A7A82" },
  primary: {
    gridArea: "action",
    justifySelf: { default: "end", [PHONE]: "start" },
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    height: 34,
    marginTop: { default: 0, [PHONE]: 8 },
    paddingBlock: 0,
    paddingInline: 14,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: { default: "#D9101E", ":hover": "#C8101C" },
    color: "#FFFFFF",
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
})
