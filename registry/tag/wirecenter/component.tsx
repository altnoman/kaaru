import * as stylex from "@stylexjs/stylex"

import type { TagProps } from "../_contract"

/**
 * Wirecenter's labels carry state by fill and outline, never a traffic-light hue.
 * "status": a 10px mark and the word. OK is a lime dot, watch a lime core in a green ring, stop a
 * filled deep green dot, off a gray outline. "change": a small triangle and the move, filled lime for
 * good news, a gray outline when worse, a short dash when neither. "callout": a lime key bar and a
 * small label, as pinned over the peak capsule on a tile at night.
 */
export function Tag({ label, kind = "status", direction = "up", tone, status }: TagProps) {
  if (kind === "change") {
    const flat = tone === "neutral"
    const good = tone === "good"
    const up = direction === "up"
    return (
      <span {...stylex.props(s.change)}>
        {flat ? (
          <span aria-hidden {...stylex.props(s.flat)} />
        ) : (
          <svg width="10" height="9" viewBox="0 0 10 9" aria-hidden {...stylex.props(s.tri, !up && s.down)}>
            <path
              d="M5 1 L9 8 L1 8 Z"
              fill={good ? "#E3E65A" : "none"}
              stroke={good ? "#4E7E6B" : "#8A938D"}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </svg>
        )}
        <span>
          <span {...stylex.props(s.sr)}>{flat ? "" : up ? "Up " : "Down "}</span>
          {label}
          <span {...stylex.props(s.sr)}>{flat ? "" : good ? ", good" : ", worse"}</span>
        </span>
      </span>
    )
  }
  if (kind === "callout")
    return (
      <span {...stylex.props(s.callout)}>
        <span aria-hidden {...stylex.props(s.key)} />
        {label}
      </span>
    )
  const mark = status ?? (tone === "good" ? "ok" : tone === "bad" ? "stop" : "watch")
  return (
    <span {...stylex.props(s.status)}>
      <span aria-hidden {...stylex.props(s.dot, s[mark])} />
      {label}
    </span>
  )
}

const s = stylex.create({
  status: { display: "inline-flex", alignItems: "center", gap: 6, lineHeight: 1.3, fontSize: 13, color: "#10161A" },
  dot: { display: "inline-block", boxSizing: "border-box", width: 10, height: 10, borderRadius: 999, flexShrink: 0 },
  ok: { backgroundColor: "#E3E65A" },
  watch: { backgroundColor: "#E3E65A", borderWidth: 2.5, borderStyle: "solid", borderColor: "#4E7E6B" },
  stop: { backgroundColor: "#2E544E" },
  off: { backgroundColor: "transparent", borderWidth: 1.5, borderStyle: "solid", borderColor: "#8A938D" },
  change: { display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "#535C57", minWidth: 0, lineHeight: 1.3 },
  tri: { flexShrink: 0 },
  down: { transform: "rotate(180deg)" },
  flat: { width: 10, height: 2, borderRadius: 2, backgroundColor: "#8A938D", flexShrink: 0 },
  sr: { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)", whiteSpace: "nowrap" },
  callout: { display: "inline-flex", alignItems: "center", fontSize: 12, color: "rgba(255,255,255,.85)", whiteSpace: "nowrap" },
  key: { display: "inline-block", width: 4, height: 12, marginRight: 6, borderRadius: 999, backgroundColor: "#E3E65A" },
})
