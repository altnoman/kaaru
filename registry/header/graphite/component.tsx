"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons"

import type { HeaderProps } from "../_contract"

const PHONE = "@media (max-width: 767px)"

/**
 * A two-line page header with no frame: a small gray back link with an arrow, then a 26px semibold
 * title with the as-of time and the one recommended action in red at its end, then one line under it.
 * A verdict sentence takes that line in a darker 15px; without one, the subtitle sits there in gray.
 * On phones the title grows to a bold 30px and the time and action drop below the line.
 */
export function Header({ title, subtitle, actions, onAction, meta, back, onBack, verdict }: HeaderProps) {
  const action = actions?.find((a) => a.primary) ?? actions?.[0]
  const line = verdict ?? subtitle
  return (
    <header {...stylex.props(s.head)}>
      {back ? (
        <button type="button" onClick={onBack} {...stylex.props(s.focus, s.back)}>
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} aria-hidden {...stylex.props(s.flip)} />
          {back.label}
        </button>
      ) : null}
      <h1 {...stylex.props(s.title)}>{title}</h1>
      {meta ? <span {...stylex.props(s.meta)}>{meta}</span> : null}
      {action ? (
        <button type="button" onClick={() => onAction?.(action.id)} {...stylex.props(s.focus, s.primary)}>
          {action.label}
        </button>
      ) : null}
      {line ? <p {...stylex.props(s.lede, verdict ? s.ledeVerdict : null)}>{line}</p> : null}
    </header>
  )
}

const s = stylex.create({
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
    gridTemplateAreas: {
      default: '"back back back" "title meta action" "lede meta action"',
      [PHONE]: '"back" "title" "lede" "meta" "action"',
    },
    backgroundColor: "#FFFFFF",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  focus: {
    margin: 0,
    borderWidth: 0,
    font: "inherit",
    cursor: "pointer",
    outlineColor: "#1C1C1F",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  back: {
    gridArea: "back",
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    width: "fit-content",
    marginBottom: 4,
    padding: 0,
    backgroundColor: "transparent",
    fontSize: 13,
    color: "#7A7A82",
  },
  flip: { transform: { default: null, ":dir(rtl)": "scaleX(-1)" } },
  title: {
    gridArea: "title",
    margin: 0,
    fontSize: { default: 26, [PHONE]: 30 },
    fontWeight: { default: 600, [PHONE]: 700 },
    lineHeight: 1.15,
    letterSpacing: "-0.02em",
    color: "#1C1C1F",
    minWidth: 0,
  },
  lede: { gridArea: "lede", margin: 0, fontSize: 14, lineHeight: 1.5, color: "#7A7A82" },
  ledeVerdict: { fontSize: 15, color: "#4A4A50" },
  meta: { gridArea: "meta", fontSize: 12, color: "#7A7A82", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  primary: {
    gridArea: "action",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    height: 34,
    marginTop: { default: 0, [PHONE]: 8 },
    paddingBlock: 0,
    paddingInline: 14,
    borderRadius: 10,
    backgroundColor: { default: "#D9101E", ":hover": "#C8101C" },
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: 600,
    whiteSpace: "nowrap",
  },
})
