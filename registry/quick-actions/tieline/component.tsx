"use client"

import { useId } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"

import type { QuickActionsProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"
/** The glass sheen: a top highlight over a translucent white fill. */
const SHEEN =
  "linear-gradient(180deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 30%), linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.56) 55%, rgba(255, 255, 255, 0.66) 100%)"
const BLUR = "blur(24px) saturate(160%)"
/** The glass rim: a gradient hairline that catches light top-left and dims bottom-right, instead of a solid border. */
const RIM =
  "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.35) 30%, rgba(255, 255, 255, 0.05) 55%, rgba(14, 14, 12, 0.07) 80%, rgba(255, 255, 255, 0.55) 100%)"

/**
 * Icon tiles in a glass card on desktop: a two-column grid of hairline buttons, each a gray tile with
 * its glyph beside the label and a one-line detail. On the phone the card drops its frame and the
 * shortcuts become a sideways row of round frosted buttons that bleeds to the screen edge.
 */
export function QuickActions({ title, subtitle, actions, onAction }: QuickActionsProps) {
  const id = useId()
  return (
    <section aria-labelledby={id} {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 id={id} {...stylex.props(s.title)}>
            {title}
          </h2>
          {subtitle ? <p {...stylex.props(s.sub)}>{subtitle}</p> : null}
        </div>
      </header>
      <ul {...stylex.props(s.grid)}>
        {actions.map((a) => (
          <li key={a.id} {...stylex.props(s.item)}>
            <button type="button" onClick={() => onAction?.(a.id)} {...stylex.props(s.btn)}>
              <span {...stylex.props(s.tile)}>
                <HugeiconsIcon icon={a.icon} size={20} strokeWidth={1.6} aria-hidden />
              </span>
              <span {...stylex.props(s.text)}>
                <span {...stylex.props(s.label)}>{a.label}</span>
                {a.description ? <span {...stylex.props(s.detail)}>{a.description}</span> : null}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

const s = stylex.create({
  // The glass card, bare on the phone: no sheen, blur or rim, and no side padding, so the shortcuts
  // sit straight on the page.
  card: {
    position: "relative",
    boxSizing: "border-box",
    minWidth: 0,
    height: "100%",
    display: "flex",
    flexDirection: "column",
    gap: 14,
    paddingBlock: 18,
    paddingInline: { default: 20, [PHONE]: 0 },
    borderRadius: 22,
    backgroundColor: "transparent",
    backgroundImage: { default: SHEEN, [PHONE]: "none" },
    backdropFilter: { default: BLUR, [PHONE]: "none" },
    WebkitBackdropFilter: { default: BLUR, [PHONE]: "none" },
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
    "::before": {
      content: '""',
      display: { default: "block", [PHONE]: "none" },
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage: RIM,
      maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
      maskClip: "content-box, border-box",
      maskComposite: "exclude",
      pointerEvents: "none",
    },
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minHeight: 38 },
  titles: { display: "grid", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.005em", color: "#0E0E0C" },
  sub: { margin: 0, fontSize: 13, color: "#6B6A64", lineHeight: 1.4 },
  grid: {
    display: "grid",
    gridTemplateColumns: { default: "repeat(2, minmax(0, 1fr))", [PHONE]: "none" },
    gridAutoFlow: { default: "row", [PHONE]: "column" },
    gridAutoColumns: { default: null, [PHONE]: "76px" },
    gap: { default: 8, [PHONE]: 6 },
    overflowX: { default: "visible", [PHONE]: "auto" },
    scrollbarWidth: "none",
    overscrollBehaviorX: "contain",
    marginInline: { default: 0, [PHONE]: -16 },
    paddingInline: { default: 0, [PHONE]: 16 },
    marginTop: { default: 0, [PHONE]: -6 },
    marginBottom: 0,
    paddingBlock: 0,
    listStyle: "none",
  },
  item: { minWidth: 0 },
  btn: {
    boxSizing: "border-box",
    width: "100%",
    display: "flex",
    flexDirection: { default: "row", [PHONE]: "column" },
    alignItems: "center",
    gap: { default: 10, [PHONE]: 8 },
    minHeight: 56,
    margin: 0,
    padding: { default: 8, [PHONE]: 0 },
    borderRadius: 14,
    borderWidth: { default: 1, [PHONE]: 0 },
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    backgroundColor: { default: "transparent", ":hover": "#F0EFEA", [PHONE]: "transparent" },
    color: "#0E0E0C",
    font: "inherit",
    textAlign: { default: "left", [PHONE]: "center" },
    cursor: "pointer",
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
    outlineColor: "#A673EE",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    transform: { default: null, ":active": "scale(0.96)" },
    transitionProperty: "transform, background-color",
    transitionDuration: { default: "160ms", [REDUCED]: "0.01ms" },
  },
  tile: {
    flexShrink: 0,
    boxSizing: "border-box",
    width: { default: 40, [PHONE]: 56 },
    height: { default: 40, [PHONE]: 56 },
    display: "grid",
    placeItems: "center",
    borderRadius: { default: 12, [PHONE]: 999 },
    backgroundColor: { default: "#F0EFEA", [PHONE]: "rgba(252, 252, 250, 0.72)" },
    borderWidth: { default: 0, [PHONE]: 1 },
    borderStyle: "solid",
    borderColor: "rgba(255,255,255,0.75)",
    backdropFilter: { default: null, [PHONE]: "blur(14px)" },
    WebkitBackdropFilter: { default: null, [PHONE]: "blur(14px)" },
  },
  text: { display: "grid", minWidth: 0 },
  label: { fontSize: { default: 13, [PHONE]: 12 }, fontWeight: 500, lineHeight: 1.25 },
  detail: {
    display: { default: "block", [PHONE]: "none" },
    fontSize: 12,
    color: "#6B6A64",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
})
