import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, ArrowUp01Icon } from "@hugeicons/core-free-icons"

import type { TagProps } from "../_contract"

/**
 * Tieline's tags. "status": a small ink pill ("Rotate soon"). "change": a gray chip with an arrow,
 * tinted pink when the move is good news. "callout": a near-white label pinned over a chart mark
 * ("Peak 38.5K"); the parent places it.
 */
export function Tag({ label, kind = "status", direction = "up", tone = "neutral" }: TagProps) {
  if (kind === "change")
    return (
      <span {...stylex.props(s.delta, tone === "good" && s.good)}>
        <HugeiconsIcon icon={direction === "down" ? ArrowDown01Icon : ArrowUp01Icon} size={12} strokeWidth={2} aria-hidden />
        {direction === "down" && <span {...stylex.props(s.sr)}>down </span>}
        {label}
        {tone !== "neutral" && <span {...stylex.props(s.sr)}>{tone === "good" ? ", better" : ", worse"}</span>}
      </span>
    )
  if (kind === "callout") return <span {...stylex.props(s.peak)}>{label}</span>
  return <span {...stylex.props(s.tag)}>{label}</span>
}

const s = stylex.create({
  tag: {
    display: "inline-block",
    height: 20,
    paddingInline: 8,
    borderRadius: 999,
    backgroundColor: "#0E0E0C",
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: 500,
    lineHeight: "20px",
    whiteSpace: "nowrap",
  },
  delta: {
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "center",
    gap: 3,
    height: 22,
    paddingInline: 8,
    borderRadius: 999,
    backgroundColor: "#F0EFEA",
    color: "#0E0E0C",
    fontSize: 12,
    fontWeight: 500,
    lineHeight: 1.45,
    whiteSpace: "nowrap",
    fontFeatureSettings: "'tnum' 1",
  },
  good: { backgroundColor: "#FBE0F0" },
  peak: {
    display: "inline-block",
    paddingBlock: 2,
    paddingInline: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    fontSize: 11,
    lineHeight: 1.45,
    color: "#0E0E0C",
    whiteSpace: "nowrap",
    fontFeatureSettings: "'tnum' 1",
  },
  sr: { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" },
})
