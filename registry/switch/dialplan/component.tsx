"use client"

import * as stylex from "@stylexjs/stylex"

import type { SwitchProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Dialplan's switch: a 46 by 28 gray track (51 by 31 on phones, the iOS size) that fills with the
 * rose-to-tangerine gradient when on, a white 22px knob sliding over in 220ms. The hit area reaches 8px
 * past the track. It reads the same on white and on frosted glass, so `tone` changes nothing.
 */
export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      {...stylex.props(s.track, checked && s.on, disabled && s.disabled)}
    >
      <span aria-hidden {...stylex.props(s.knob, checked && s.knobOn)} />
    </button>
  )
}

const s = stylex.create({
  track: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    position: "relative",
    flexShrink: 0,
    width: { default: 46, [PHONE]: 51 },
    height: { default: 28, [PHONE]: 31 },
    borderRadius: 999,
    backgroundColor: "#ECECEB",
    transitionProperty: "background-color",
    transitionDuration: "220ms",
    padding: 0,
    "::before": { content: '""', position: "absolute", inset: -8 },
    outline: { default: "none", ":focus-visible": "2px solid #232322" },
    outlineOffset: 2,
  },
  on: { backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)" },
  knob: {
    position: "absolute",
    top: 3,
    left: 3,
    width: { default: 22, [PHONE]: 25 },
    height: { default: 22, [PHONE]: 25 },
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    transitionProperty: "transform",
    transitionDuration: "220ms",
    transitionTimingFunction: "cubic-bezier(.32,.72,0,1)",
  },
  knobOn: { transform: { default: "translateX(18px)", [PHONE]: "translateX(20px)" } },
  disabled: { opacity: 0.45, cursor: "default" },
})
