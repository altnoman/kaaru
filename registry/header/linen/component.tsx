"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Search01Icon } from "@hugeicons/core-free-icons"

import type { HeaderProps } from "../_contract"

/**
 * The top of a white page under a soft blue glow from both corners. A quiet breadcrumb trail runs
 * along the top with slash separators; under it the title, one muted line and pill actions, the
 * primary one filled in deep blue.
 */
export function Header({ title, subtitle, breadcrumb, actions, searchPlaceholder, onAction }: HeaderProps) {
  const trail = breadcrumb ?? []
  return (
    <header {...stylex.props(styles.root)}>
      {trail.length || searchPlaceholder ? (
        <div {...stylex.props(styles.top)}>
          <nav aria-label="Breadcrumb" {...stylex.props(styles.crumbs)}>
            <ol {...stylex.props(styles.trail)}>
              {trail.map((c, i) => {
                const last = i === trail.length - 1
                return (
                  <li key={`${c}-${i}`} {...stylex.props(styles.crumbItem, i < trail.length - 2 && styles.crumbFar)}>
                    {i > 0 ? (
                      <span aria-hidden {...stylex.props(styles.sep)}>
                        /
                      </span>
                    ) : null}
                    <span aria-current={last ? "page" : undefined} {...stylex.props(last ? styles.crumbNow : i === 0 ? styles.crumbUnit : styles.crumb)}>
                      {c}
                    </span>
                  </li>
                )
              })}
            </ol>
          </nav>
          {searchPlaceholder ? (
            <button type="button" onClick={() => onAction?.("search")} aria-label={searchPlaceholder} title={searchPlaceholder} {...stylex.props(styles.tool)}>
              <HugeiconsIcon icon={Search01Icon} size={16} strokeWidth={1.6} aria-hidden />
            </button>
          ) : null}
        </div>
      ) : null}

      <div {...stylex.props(styles.head)}>
        <div {...stylex.props(styles.text)}>
          <h1 {...stylex.props(styles.title)}>{title}</h1>
          {subtitle ? <p {...stylex.props(styles.subtitle)}>{subtitle}</p> : null}
        </div>
        {actions?.length ? (
          <div {...stylex.props(styles.actions)}>
            {actions.map((a) => (
              <button key={a.id} type="button" onClick={() => onAction?.(a.id)} {...stylex.props(styles.btn, a.primary ? styles.primary : styles.secondary)}>
                {a.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </header>
  )
}

const NARROW = "@media (max-width: 1023px)"

const styles = stylex.create({
  root: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: 32,
    width: "100%",
    paddingTop: 20,
    paddingBottom: 18,
    paddingInline: { default: 24, "@media (max-width: 640px)": 16 },
    backgroundColor: "#FFFFFF",
    backgroundImage:
      "radial-gradient(52% 90% at 94% 0%, #DFEAFC 0%, rgba(223, 234, 252, 0) 72%), radial-gradient(42% 75% at 6% 0%, #EEF4FE 0%, rgba(238, 244, 254, 0) 70%)",
    color: "#2A3342",
    fontFamily: "inherit",
  },
  top: { display: "flex", alignItems: "center", gap: 10, minWidth: 0 },
  crumbs: { flexGrow: 1, minWidth: 0 },
  trail: { display: "flex", alignItems: "center", gap: 7, margin: 0, padding: 0, listStyle: "none", fontSize: 13, whiteSpace: "nowrap", overflow: "hidden" },
  crumbItem: { display: "flex", alignItems: "center", gap: 7, minWidth: 0 },
  crumbFar: { display: { default: "flex", [NARROW]: "none" } },
  sep: { color: "#6E7480", opacity: 0.55 },
  crumbUnit: { color: "#5E6673" },
  crumb: { color: "#2A3342", fontWeight: 500 },
  crumbNow: { color: "#2A3342", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis" },
  tool: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    boxSizing: "border-box",
    width: 30,
    height: 30,
    padding: 0,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "rgba(42, 51, 66, 0.075)",
    backgroundColor: { default: "#FFFFFF", ":hover": "#F4F4F5" },
    color: "#2A3342",
    cursor: "pointer",
    outlineColor: "#3284F6",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  head: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12 },
  text: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flexGrow: 1, flexBasis: 0 },
  title: { margin: 0, fontSize: 24, fontWeight: 500, letterSpacing: "-0.02em", lineHeight: 1.25 },
  subtitle: { margin: 0, fontSize: 13, lineHeight: 1.45, color: "#5E6673", maxWidth: "80ch" },
  actions: { display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 },
  btn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: { default: 32, "@media (pointer: coarse)": 44 },
    paddingInline: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: "nowrap",
    cursor: "pointer",
    transitionProperty: "background-color, border-color, color",
    transitionDuration: "140ms",
    outlineColor: "#3284F6",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  primary: {
    backgroundColor: { default: "#1D518D", ":hover": "#245FA3" },
    borderColor: { default: "#1D518D", ":hover": "#245FA3" },
    color: "#FFFFFF",
  },
  secondary: {
    backgroundColor: { default: "#FFFFFF", ":hover": "#FAFAFA" },
    borderColor: "rgba(42, 51, 66, 0.075)",
    color: "#2A3342",
  },
})
