import * as stylex from "@stylexjs/stylex"

import type { SwitchProps } from "../_contract"

/** Tieline's iOS-style switch: a soft gray track that turns orchid when on, with a 44 px hit area. */
export function Switch({ checked, onChange, label, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      {...stylex.props(s.sw, checked && s.swOn)}
    >
      <span {...stylex.props(s.knob, checked && s.knobOn)} />
    </button>
  )
}

const s = stylex.create({
  sw: {
    flexShrink: 0,
    position: "relative",
    width: 46,
    height: 28,
    padding: 0,
    borderRadius: 999,
    borderWidth: 0,
    backgroundColor: "#C9C8C0",
    cursor: { default: "pointer", ":disabled": "not-allowed" },
    opacity: { default: 1, ":disabled": 0.5 },
    transitionProperty: "background-color",
    transitionDuration: "160ms",
    touchAction: "manipulation",
    outline: { default: "none", ":focus-visible": "2px solid #A673EE" },
    outlineOffset: 2,
    // A 44 px hit area around the 28 px track.
    "::before": { content: '""', position: "absolute", inset: -8 },
  },
  swOn: { backgroundColor: "#A673EE" },
  knob: {
    position: "absolute",
    top: 3,
    left: 3,
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundColor: "#FCFCFA",
    transitionProperty: "transform",
    transitionDuration: "240ms",
    transitionTimingFunction: "cubic-bezier(.32,.72,0,1)",
  },
  knobOn: { transform: "translateX(18px)" },
})
