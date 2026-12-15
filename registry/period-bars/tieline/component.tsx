"use client"

import { useId } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons"

import type { PeriodBarsProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const REDUCE = "@media (prefers-reduced-motion: reduce)"
/** The glass sheen: a top highlight over a translucent white fill. */
const SHEEN =
  "linear-gradient(180deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 30%), linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.56) 55%, rgba(255, 255, 255, 0.66) 100%)"
const BLUR = "blur(24px) saturate(160%)"
/** The glass rim: a gradient hairline that catches light top-left and dims bottom-right, instead of a solid border. */
const RIM =
  "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.35) 30%, rgba(255, 255, 255, 0.05) 55%, rgba(14, 14, 12, 0.07) 80%, rgba(255, 255, 255, 0.55) 100%)"

/**
 * "This period / Before" on a glass card: each figure in light digits, then this period's bar in
 * pink and violet stripes over the previous period's as a gray fill in a gray well, both on the
 * figure's own scale.
 */
export function PeriodBars({ title, subtitle, period, previousLabel = "Before", metrics, action, onAction }: PeriodBarsProps) {
  const id = useId()
  return (
    <section aria-labelledby={`${id}-h`} {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 id={`${id}-h`} {...stylex.props(s.title)}>
            {title}
          </h2>
          {subtitle ? <p {...stylex.props(s.sub)}>{subtitle}</p> : null}
        </div>
        {action ? (
          <div {...stylex.props(s.action)}>
            <button type="button" aria-label={action} title={action} onClick={onAction} {...stylex.props(s.round)}>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} strokeWidth={1.6} aria-hidden />
            </button>
          </div>
        ) : null}
      </header>
      <div {...stylex.props(s.metrics)}>
        {metrics.map((k) => {
          const max = Math.max(k.now, k.previous, 1)
          return (
            <div key={k.id} {...stylex.props(s.metric)}>
              <span {...stylex.props(s.label)}>{k.label}</span>
              <Figure text={k.value} />
              <div {...stylex.props(s.pair)} role="img" aria-label={`${period}: ${k.value}. Previous period: ${k.previousValue}.`}>
                <div {...stylex.props(s.col)}>
                  <span {...stylex.props(s.colLabel)}>{period}</span>
                  <span {...stylex.props(s.slot)}>
                    <span {...stylex.props(s.fill, s.w((k.now / max) * 100), s.accentStripes)} />
                  </span>
                </div>
                <div {...stylex.props(s.col)}>
                  <span {...stylex.props(s.colLabel)}>
                    {previousLabel} · {k.previousValue}
                  </span>
                  <span {...stylex.props(s.slot)}>
                    <span {...stylex.props(s.fill, s.w((k.previous / max) * 100), s.g3)} />
                  </span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

/** Light digits in ink, a leading currency sign or a trailing unit in muted gray at 0.6 size. */
function Figure({ text }: { text: string }) {
  const m = /^([^\d-+]*)([-+]?[\d.,:]+)(.*)$/.exec(text)
  const [pre, num, post] = m ? [m[1], m[2], m[3]] : ["", text, ""]
  return (
    <span {...stylex.props(s.figure)}>
      {pre ? <span {...stylex.props(s.unit, s.pre)}>{pre}</span> : null}
      {num}
      {post ? <span {...stylex.props(s.unit)}>{post}</span> : null}
    </span>
  )
}

const s = stylex.create({
  // Glass card: a translucent white sheen over the blurred page, the light-catching rim on ::before, 22px corners.
  card: {
    position: "relative",
    boxSizing: "border-box",
    minWidth: 0,
    height: "100%",
    display: "flex",
    flexDirection: "column",
    gap: 14,
    paddingBlock: 18,
    paddingInline: { default: 20, [PHONE]: 18 },
    borderRadius: 22,
    // Opaque enough that text keeps its contrast whatever the blurred page behind it is.
    backgroundColor: "transparent",
    backgroundImage: SHEEN,
    backdropFilter: BLUR,
    WebkitBackdropFilter: BLUR,
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
    "::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage: RIM,
      maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
      maskOrigin: "content-box, border-box",
      maskClip: "content-box, border-box",
      maskComposite: "exclude",
      pointerEvents: "none",
    },
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minHeight: 38 },
  titles: { display: "grid", gap: 2, minWidth: 0 },
  title: { margin: 0, padding: 0, fontSize: 15, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.005em", color: "#0E0E0C" },
  sub: { margin: 0, padding: 0, fontSize: 13, color: "#6B6A64", lineHeight: 1.4 },
  action: { flexShrink: 0, display: "flex", alignItems: "center", gap: 6 },
  // The round ghost ↗, 40px on desktop, 44px on the phone.
  round: {
    flexShrink: 0,
    boxSizing: "border-box",
    width: { default: 40, [PHONE]: 44 },
    height: { default: 40, [PHONE]: 44 },
    display: "inline-grid",
    placeItems: "center",
    paddingBlock: 1,
    paddingInline: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    backgroundColor: { default: "transparent", ":hover": "#F0EFEA" },
    color: "#0E0E0C",
    font: "inherit",
    cursor: "pointer",
    touchAction: "manipulation",
    outlineColor: "#A673EE",
    outlineOffset: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: 2,
    transitionProperty: "background-color, transform",
    transitionDuration: { default: "160ms", [REDUCE]: "0.01ms" },
    transform: { default: null, ":active": "scale(0.97)" },
  },

  metrics: { display: "grid", gap: 18 },
  metric: { display: "grid", gap: 8 },
  label: { fontSize: 13, color: "#6B6A64" },
  // The figure: light digits, the sign or unit at 0.6 size in muted gray.
  figure: { fontSize: 30, fontWeight: 300, letterSpacing: "-0.025em", lineHeight: 1, fontVariantNumeric: "tabular-nums" },
  unit: { color: "#6B6A64", fontSize: "0.6em", marginLeft: 2 },
  pre: { marginLeft: 0, marginRight: 2 },
  pair: { display: "grid", gap: 6 },
  col: { display: "grid", gridTemplateColumns: "1fr", gap: 4 },
  colLabel: { fontSize: 11, color: "#6B6A64" },
  slot: { display: "block", height: 14, borderRadius: 999, backgroundColor: "#F0EFEA", overflow: "hidden" },
  fill: { display: "block", height: "100%", borderRadius: 999, minWidth: 6 },
  w: (pct: number) => ({ width: `${pct}%` }),
  // This period: violet and pink stripes. The previous period: a soft gray fill.
  accentStripes: { backgroundImage: "repeating-linear-gradient(90deg, #A673EE 0 2px, #F48ACB 2px 5px)" },
  g3: { backgroundColor: "#C9C8C0" },
})
