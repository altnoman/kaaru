"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Add01Icon } from "@hugeicons/core-free-icons"

import type { HeaderProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/*
 * A light, airy page header straight on the canvas: a large light-weight title, then the verdict in ink
 * with the account's context trailing in gray, and one action at the right as a peach pill with its
 * plus in a small sunset disc. On phones the title turns medium and the action spans the width.
 */
export function Header({ title, subtitle, verdict, actions = [], onAction }: HeaderProps) {
  const main = actions.find((x) => x.primary) ?? actions[0]
  const lead = verdict ?? subtitle
  const trail = verdict ? subtitle : undefined
  return (
    <header {...stylex.props(s.header)}>
      <div {...stylex.props(s.titles)}>
        <h1 {...stylex.props(s.h1)}>{title}</h1>
        {lead && (
          <p {...stylex.props(s.verdict)}>
            {lead}
            {trail && (
              <>
                {" "}
                <span {...stylex.props(s.meta)}>{trail}</span>
              </>
            )}
          </p>
        )}
      </div>
      {main && (
        <div {...stylex.props(s.cta)}>
          <button type="button" onClick={() => onAction?.(main.id)} {...stylex.props(s.primary)}>
            <span aria-hidden {...stylex.props(s.disc)}>
              <HugeiconsIcon icon={main.icon ?? Add01Icon} size={14} strokeWidth={1.6} />
            </span>
            {main.label}
          </button>
        </div>
      )}
    </header>
  )
}

const s = stylex.create({
  header: {
    position: "relative",
    zIndex: 2,
    display: "flex",
    flexDirection: { default: "row", [PHONE]: "column" },
    alignItems: { default: "flex-end", [PHONE]: "stretch" },
    justifyContent: "space-between",
    gap: 16,
    paddingTop: { default: 4, [PHONE]: 0 },
    paddingInline: 4,
    color: "#232322",
  },
  titles: { display: "grid", gap: 6, minWidth: 0 },
  h1: {
    margin: 0,
    fontSize: 34,
    fontWeight: { default: 300, [PHONE]: 500 },
    letterSpacing: { default: "-0.025em", [PHONE]: "-0.02em" },
    lineHeight: 1.1,
  },
  verdict: { margin: 0, fontSize: { default: 14, [PHONE]: 15 }, lineHeight: 1.45, maxWidth: "70ch" },
  meta: { color: "#6B6B68", whiteSpace: "nowrap" },
  cta: { flexShrink: 0, display: { default: "block", [PHONE]: "grid" } },
  primary: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: { default: 44, [PHONE]: 48 },
    paddingLeft: 8,
    paddingRight: 20,
    borderRadius: 999,
    backgroundColor: { default: "#FDE3D3", ":hover": "#FBD5C0" },
    color: "#232322",
    fontFamily: "inherit",
    fontSize: 14,
    fontWeight: 500,
    whiteSpace: "nowrap",
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
    transform: { default: null, ":active": "scale(0.97)" },
  },
  disc: {
    display: "grid",
    placeItems: "center",
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)",
    color: "#FFFFFF",
    flexShrink: 0,
  },
})
