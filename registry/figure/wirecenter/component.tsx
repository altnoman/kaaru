import * as stylex from "@stylexjs/stylex"

import type { FigureProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Wirecenter's big figure: a light display number (Urbanist) with tabular digits and tight tracking,
 * and a small medium-weight unit on its baseline. "xl" is the page's one hero number, at weight 300.
 */
export function Figure({ value, unit, size = "m", tone = "light" }: FigureProps) {
  const dark = tone === "dark"
  return (
    <span {...stylex.props(s.wrap, dark ? s.wrapDark : s.wrapLight)}>
      <span {...stylex.props(s.value, s[size])}>{value}</span>
      {unit && <span {...stylex.props(s.unit, dark && s.unitDark)}>{unit}</span>}
    </span>
  )
}

const DISPLAY = "var(--font-urbanist), Urbanist, var(--font-inter), Inter, ui-sans-serif, system-ui, sans-serif"

const s = stylex.create({
  wrap: { display: "inline-flex", alignItems: "baseline", gap: 6, minWidth: 0, whiteSpace: "nowrap" },
  wrapLight: { color: "#10161A" },
  wrapDark: { color: "#F3F5F6" },
  value: {
    fontFamily: DISPLAY,
    fontWeight: 400,
    letterSpacing: "-0.025em",
    lineHeight: 1,
    fontVariantNumeric: "tabular-nums",
  },
  s: { fontSize: 22 },
  m: { fontSize: { default: 32, "@media (max-width: 1280px)": 28 } },
  l: { fontSize: 40 },
  xl: { fontSize: { default: 52, [PHONE]: 46 }, fontWeight: 300 },
  unit: { fontSize: 14, color: "#535C57", fontFamily: DISPLAY, fontWeight: 500 },
  unitDark: { color: "#CBD3D8" },
})
