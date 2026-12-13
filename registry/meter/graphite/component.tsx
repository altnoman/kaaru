import * as stylex from "@stylexjs/stylex"

import type { MeterProps } from "../_contract"

/**
 * A thin 6px gray track with a charcoal bar and the reading set in tabular figures at its end. Marks
 * are short ink ticks that stand just proud of the track. A muted label leads and a caption follows,
 * all in a white tile on one hairline with 14px corners.
 */
export function Meter({ label, value, max, reading, caption, marks }: MeterProps) {
  const pct = (n: number) => `${Math.min(100, Math.max(0, max > 0 ? (n / max) * 100 : 0))}%`
  return (
    <div {...stylex.props(styles.root)}>
      <span {...stylex.props(styles.label)}>{label}</span>
      <span {...stylex.props(styles.meter)}>
        <span role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-valuetext={reading} {...stylex.props(styles.track)}>
          <span {...stylex.props(styles.bar)} style={{ inlineSize: pct(value) }} />
          {marks?.map((m) => (
            <span key={m} aria-hidden {...stylex.props(styles.tick)} style={{ insetInlineStart: pct(m) }} />
          ))}
        </span>
        <span {...stylex.props(styles.reading)}>{reading}</span>
      </span>
      {caption ? <span {...stylex.props(styles.caption)}>{caption}</span> : null}
    </div>
  )
}

const styles = stylex.create({
  root: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: 6,
    width: "100%",
    minWidth: 0,
    paddingBlock: 14,
    paddingInline: { default: 16, "@media (max-width: 767px)": 12 },
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E3E3E6",
    color: "#1C1C1F",
    fontFamily: "inherit",
  },
  label: { fontSize: 12, color: "#7A7A82" },
  meter: { display: "flex", alignItems: "center", gap: 8, minWidth: 0 },
  track: { position: "relative", flexGrow: 1, minWidth: 80, height: 6, borderRadius: 999, backgroundColor: "#E8E8EB" },
  bar: { position: "absolute", insetBlock: 0, insetInlineStart: 0, borderRadius: 999, backgroundColor: "#4E504F" },
  tick: { position: "absolute", top: -3, bottom: -3, width: 2, marginInlineStart: -1, backgroundColor: "#1C1C1F" },
  reading: { flexShrink: 0, fontSize: 13, fontVariantNumeric: "tabular-nums", textAlign: "end", whiteSpace: "nowrap" },
  caption: { fontSize: 12, color: "#7A7A82" },
})
