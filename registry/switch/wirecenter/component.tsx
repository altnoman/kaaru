import * as stylex from "@stylexjs/stylex"

import type { SwitchProps } from "../_contract"

/**
 * Wirecenter's switch: a 44 by 26 track that turns lime when on, the knob slides 18px on the sheet's
 * ease and turns ink. "light" on white (gray track, white knob); "dark" on the smoked-glass card
 * (translucent track, near-white knob that turns solid dark when on). 44px hit area.
 */
export function Switch({ checked, onChange, label, disabled, tone = "light" }: SwitchProps) {
  const dark = tone === "dark"
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      {...stylex.props(s.hit, disabled && s.disabled)}
    >
      <span {...stylex.props(s.track, dark && s.trackDark, checked && s.on)}>
        <span {...stylex.props(s.knob, dark && s.knobDark, checked && s.knobOn, checked && dark && s.knobOnDark)} />
      </span>
    </button>
  )
}

const s = stylex.create({
  hit: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    cursor: "pointer",
    minHeight: 44,
    minWidth: 44,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
  },
  track: {
    position: "relative",
    width: 44,
    height: 26,
    borderRadius: 999,
    backgroundColor: "#E6EAE6",
    transition: "background-color 220ms",
  },
  trackDark: { backgroundColor: "rgba(255,255,255,.14)" },
  on: { backgroundColor: "#E3E65A" },
  knob: {
    position: "absolute",
    top: 3,
    left: 3,
    width: 20,
    height: 20,
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    transition: "transform 220ms cubic-bezier(.32,.72,0,1)",
  },
  knobDark: { backgroundColor: "#F3F5F6" },
  knobOn: { transform: "translateX(18px)", backgroundColor: "#10161A" },
  // A solid knob: the card behind it is translucent over the photo.
  knobOnDark: { backgroundColor: "#181E25" },
  disabled: { opacity: 0.45, cursor: "default" },
})
