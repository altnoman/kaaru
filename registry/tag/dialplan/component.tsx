import * as stylex from "@stylexjs/stylex"

import type { TagProps } from "../_contract"

/**
 * Dialplan's pills. "status" is the dated pill on an alert ("Dec 22"): when the status is pressing
 * ("watch" or "stop") it turns peach with a small sunset dot; otherwise it stays pale gray with muted text.
 * "callout" is the count badge pinned to a thumbnail: peach with ink text, white with muted text when
 * `tone` is "neutral". This look draws no arrows, so "change" shows its label in the quiet gray pill.
 */
export function Tag({ label, kind = "status", tone, status }: TagProps) {
  if (kind === "callout") {
    return <span {...stylex.props(s.badge, tone === "neutral" && s.badgeQuiet)}>{label}</span>
  }
  const st = status ?? (tone === "good" ? "ok" : tone === "bad" ? "stop" : "watch")
  const high = kind === "status" && (st === "watch" || st === "stop")
  return (
    <span {...stylex.props(s.when, high && s.whenHigh)}>
      {high && <i aria-hidden {...stylex.props(s.dot)} />}
      {label}
    </span>
  )
}

const s = stylex.create({
  when: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 22,
    paddingInline: 9,
    borderRadius: 999,
    backgroundColor: "#F4F4F3",
    color: "#6B6B68",
    fontSize: 11,
    fontWeight: 500,
    whiteSpace: "nowrap",
  },
  whenHigh: { backgroundColor: "#FDE3D3", color: "#232322" },
  dot: { width: 6, height: 6, borderRadius: 999, backgroundImage: "linear-gradient(90deg, #E0438F 0%, #F2556A 55%, #F7712B 100%)" },
  badge: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 26,
    height: 20,
    paddingInline: 7,
    borderRadius: 999,
    backgroundColor: "#FDE3D3",
    color: "#232322",
    fontSize: 11,
    fontWeight: 500,
    fontVariantNumeric: "tabular-nums",
    lineHeight: 1,
    boxSizing: "border-box",
  },
  badgeQuiet: { backgroundColor: "#FFFFFF", color: "#6B6B68" },
})
