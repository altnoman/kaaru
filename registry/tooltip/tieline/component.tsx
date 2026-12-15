"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"

import type { TooltipProps } from "../_contract"

/**
 * Tieline's nav tooltip: an ink pill 8 px below (or above) its trigger, centered, the group in a
 * quieter white after a middle dot. Shown on hover and keyboard focus, faded in over 160 ms.
 */
export function Tooltip({ label, detail, children, placement = "bottom", open }: TooltipProps) {
  const [hover, setHover] = useState(false)
  const [focus, setFocus] = useState(false)
  const shown = open ?? (hover || focus)
  return (
    <span
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={() => setFocus(false)}
      {...stylex.props(s.wrap)}
    >
      {children}
      <span aria-hidden {...stylex.props(s.tip, placement === "top" && s.top, shown && s.shown)}>
        {label}
        {detail && <span {...stylex.props(s.group)}> · {detail}</span>}
      </span>
    </span>
  )
}

const s = stylex.create({
  wrap: { position: "relative", display: "inline-flex" },
  tip: {
    position: "absolute",
    top: "calc(100% + 8px)",
    left: "50%",
    transform: "translateX(-50%)",
    paddingBlock: 7,
    paddingInline: 12,
    borderRadius: 999,
    backgroundColor: "#0E0E0C",
    color: "#FFFFFF",
    fontSize: 12,
    lineHeight: 1.45,
    fontWeight: 400,
    whiteSpace: "nowrap",
    pointerEvents: "none",
    opacity: 0,
    zIndex: 30,
    transitionProperty: "opacity",
    transitionDuration: "160ms",
  },
  top: { top: "auto", bottom: "calc(100% + 8px)" },
  shown: { opacity: 1 },
  group: { color: "rgba(252, 252, 250, 0.55)" },
})
