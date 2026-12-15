"use client"

import { useCallback, useEffect, useId, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { MoreHorizontalIcon } from "@hugeicons/core-free-icons"

import type { ShareBarProps, ShareMenuItem } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const REDUCE = "@media (prefers-reduced-motion: reduce)"
/** The glass blur behind the plate (its own gradients replace the white sheen). */
const BLUR = "blur(24px) saturate(160%)"
/** The glass rim: a gradient hairline that catches light top-left and dims bottom-right, instead of a solid border. */
const RIM =
  "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.35) 30%, rgba(255, 255, 255, 0.05) 55%, rgba(14, 14, 12, 0.07) 80%, rgba(255, 255, 255, 0.55) 100%)"

/**
 * The month's spend on a deep night-violet plate: the total with a switch between cuts, one segmented
 * bar (the lead part in pink, the rest stepping down in white), a row per part with its note, value and
 * share, and a glass ⋯ in the corner whose menu drops down on desktop and rises as a sheet on the phone.
 */
export function ShareBar({ title, subtitle, views, viewsLabel, menu, menuLabel, onMenu, onPick }: ShareBarProps) {
  const id = useId()
  const [view, setView] = useState(views[0]?.id)
  const cur = views.find((v) => v.id === view) ?? views[0]
  const parts = cur?.parts ?? []
  const sum = parts.reduce((a, p) => a + p.value, 0)
  const pct = (v: number) => (sum > 0 ? (v / sum) * 100 : 0)
  const name = menuLabel ?? title

  return (
    <section aria-labelledby={`${id}-h`} {...stylex.props(s.card, s.plate)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 id={`${id}-h`} {...stylex.props(s.title)}>
            {title}
          </h2>
          {subtitle ? <p {...stylex.props(s.sub)}>{subtitle}</p> : null}
        </div>
        {menu && menu.length > 0 ? (
          <div {...stylex.props(s.action)}>
            <Menu label={name} items={menu} onPick={(itemId) => onMenu?.(itemId)} />
          </div>
        ) : null}
      </header>
      {cur ? (
        <>
          <div {...stylex.props(s.top)}>
            <Figure text={cur.total} />
            {views.length > 1 ? (
              <div role="group" aria-label={viewsLabel ?? "View"} {...stylex.props(s.track)}>
                {views.map((o) => {
                  const on = o.id === cur.id
                  return (
                    <button key={o.id} type="button" aria-pressed={on} onClick={() => setView(o.id)} {...stylex.props(s.opt, on && s.optOn)}>
                      {o.label}
                    </button>
                  )
                })}
              </div>
            ) : null}
          </div>
          <div role="img" aria-label={parts.map((p) => `${p.label} ${p.display}`).join(", ")} {...stylex.props(s.bar)}>
            {parts.map((p, k) => (
              <span key={`${k}-${p.label}`} {...stylex.props(s.seg, s.w(pct(p.value)), fills[k % fills.length])} />
            ))}
          </div>
          <ul {...stylex.props(s.list)}>
            {parts.map((p, k) => (
              <li key={`${k}-${p.label}`}>
                <button type="button" onClick={() => onPick?.(cur.id, p.label)} {...stylex.props(s.row)}>
                  <span aria-hidden {...stylex.props(s.swatch, fills[k % fills.length])} />
                  <span {...stylex.props(s.name)}>
                    <span>{p.label}</span>
                    {p.note ? <span {...stylex.props(s.note)}>{p.note}</span> : null}
                  </span>
                  <span {...stylex.props(s.val)}>{p.display}</span>
                  <span {...stylex.props(s.share)}>{Math.round(pct(p.value))}%</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  )
}

/** The digits in white, a leading currency sign or a trailing unit at 0.6 size in a softer white. */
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

/**
 * The glass ⋯ and its menu: an anchored panel on desktop and an action sheet on the phone. Arrow keys
 * move, Escape closes and returns focus to the button, a press outside closes it.
 */
function Menu({ label, items, onPick }: { label: string; items: ShareMenuItem[]; onPick: (id: string) => void }) {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()
  const close = useCallback(() => setOpen(false), [])

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (![btn, panel].some((r) => r.current?.contains(t))) close()
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open, close])

  useEffect(() => {
    if (!open) return
    panel.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        btn.current?.focus()
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault()
        const all = [...(panel.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])]
        const i = all.indexOf(document.activeElement as HTMLElement)
        all[(i + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length]?.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <div {...stylex.props(s.wrap)}>
      <button
        ref={btn}
        type="button"
        aria-label={`${label} options`}
        title={`${label} options`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((v) => !v)}
        {...stylex.props(s.round)}
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} size={18} strokeWidth={1.6} aria-hidden />
      </button>
      {open ? (
        <>
          <div aria-hidden onClick={close} {...stylex.props(s.scrim)} />
          <div ref={panel} id={id} role="menu" aria-label={label} {...stylex.props(s.panel)}>
            <p aria-hidden {...stylex.props(s.sheetTitle)}>
              {label}
            </p>
            {items.map((it) => (
              <button
                key={it.id}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false)
                  btn.current?.focus()
                  onPick(it.id)
                }}
                {...stylex.props(s.item)}
              >
                {it.icon ? (
                  <span {...stylex.props(s.icon)}>
                    <HugeiconsIcon icon={it.icon} size={16} strokeWidth={1.6} aria-hidden />
                  </span>
                ) : null}
                <span {...stylex.props(s.text)}>
                  <span>{it.label}</span>
                  {it.detail ? <span {...stylex.props(s.detail)}>{it.detail}</span> : null}
                </span>
              </button>
            ))}
          </div>
        </>
      ) : null}
    </div>
  )
}

const pop = stylex.keyframes({ from: { opacity: 0, transform: "translateY(-4px)" }, to: { opacity: 1, transform: "none" } })
const up = stylex.keyframes({ from: { transform: "translateY(100%)" }, to: { transform: "none" } })

const s = stylex.create({
  // The glass card frame: blur behind, the light-catching rim on ::before, 22px corners.
  card: {
    position: "relative",
    boxSizing: "border-box",
    minWidth: 0,
    display: "flex",
    flexDirection: "column",
    gap: 14,
    paddingBlock: 18,
    paddingInline: { default: 20, [PHONE]: 18 },
    borderRadius: 22,
    backgroundColor: "transparent",
    backdropFilter: BLUR,
    WebkitBackdropFilter: BLUR,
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
  // The highlight plate: a deep night-violet fill with a violet glow at the total and a pink one
  // low on the right, so the month's spend is the one card that stands out.
  plate: {
    height: "100%",
    color: "#FFFFFF",
    backgroundImage: [
      "radial-gradient(70% 55% at 0% 0%, rgba(185, 138, 247, 0.55) 0%, rgba(185, 138, 247, 0) 70%)",
      "radial-gradient(70% 50% at 100% 100%, rgba(244, 138, 203, 0.32) 0%, rgba(244, 138, 203, 0) 70%)",
      "linear-gradient(160deg, #3A2A6A 0%, #261C4A 55%, #1B1534 100%)",
    ].join(", "),
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minHeight: 38 },
  titles: { display: "grid", gap: 2, minWidth: 0 },
  title: { margin: 0, padding: 0, fontSize: 15, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.005em", color: "#FFFFFF" },
  sub: { margin: 0, padding: 0, fontSize: 13, color: "rgba(255, 255, 255, 0.68)", lineHeight: 1.4 },
  action: { flexShrink: 0, display: "flex", alignItems: "center", gap: 6 },

  // The total: light digits, the sign at 0.6 size.
  figure: { fontSize: 36, fontWeight: 300, letterSpacing: "-0.03em", lineHeight: 1, fontVariantNumeric: "tabular-nums", color: "#FFFFFF" },
  unit: { color: "rgba(255, 255, 255, 0.6)", fontSize: "0.6em", marginLeft: 2 },
  pre: { marginLeft: 0, marginRight: 2 },

  top: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" },
  // Segmented pills on the dark plate: a faint white track, light labels, the picked option a white pill.
  track: {
    display: "inline-flex",
    alignItems: "center",
    gap: 2,
    padding: { default: 4, [PHONE]: 3 },
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    maxWidth: "100%",
  },
  opt: {
    flexShrink: 0,
    boxSizing: "border-box",
    height: { default: 30, [PHONE]: 44 },
    paddingBlock: 1,
    paddingInline: 12,
    borderRadius: 999,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: { default: "rgba(255, 255, 255, 0.78)", ":hover": "#FFFFFF" },
    font: "inherit",
    fontSize: 13,
    whiteSpace: "nowrap",
    cursor: "pointer",
    touchAction: "manipulation",
    outlineColor: "#A673EE",
    outlineOffset: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: 2,
    transitionProperty: "background-color, color",
    transitionDuration: { default: "160ms", [REDUCE]: "0.01ms" },
  },
  optOn: { backgroundColor: "#FCFCFA", color: "#0E0E0C" },

  bar: { display: "flex", gap: 3, height: 40, borderRadius: 14, overflow: "hidden" },
  seg: { minWidth: 4, borderRadius: 6 },
  w: (pct: number) => ({ flexBasis: `${pct}%`, flexGrow: 0, flexShrink: 0 }),
  // The breakdown fills on the night plate: the lead part pink, the rest step down in white.
  fLead: { backgroundColor: "#F48ACB" },
  fW1: { backgroundColor: "#FFFFFF" },
  fW2: { backgroundColor: "rgba(255, 255, 255, 0.62)" },
  fStripes: { backgroundImage: "repeating-linear-gradient(90deg, rgba(255, 255, 255, 0.75) 0 1.5px, rgba(255, 255, 255, 0.14) 1.5px 4.5px)" },
  fW3: { backgroundColor: "rgba(255, 255, 255, 0.34)" },
  fW4: { backgroundColor: "rgba(255, 255, 255, 0.18)" },

  list: { display: "grid", marginBlock: 0, marginInline: -8, padding: 0, listStyle: "none" },
  row: {
    boxSizing: "border-box",
    width: "100%",
    display: "grid",
    gridTemplateColumns: "12px minmax(0, 1fr) auto 40px",
    alignItems: "center",
    columnGap: 10,
    minHeight: 44,
    paddingBlock: 6,
    paddingInline: 8,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: { default: "transparent", ":hover": "rgba(255, 255, 255, 0.08)" },
    color: "#FFFFFF",
    font: "inherit",
    textAlign: "left",
    cursor: "pointer",
    touchAction: "manipulation",
    outlineColor: "#A673EE",
    outlineOffset: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: 2,
  },
  swatch: { width: 12, height: 12, borderRadius: 4 },
  name: { display: "grid", fontSize: 14, minWidth: 0 },
  note: { fontSize: 12, color: "rgba(255, 255, 255, 0.66)" },
  val: { fontSize: 14, fontVariantNumeric: "tabular-nums" },
  share: { fontSize: 12, color: "rgba(255, 255, 255, 0.66)", textAlign: "right", fontVariantNumeric: "tabular-nums" },

  // The glass round ⋯ button, 40px on desktop, 44px on the phone.
  wrap: { position: "relative", display: "inline-flex" },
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
    borderColor: "rgba(255,255,255,0.7)",
    backgroundColor: { default: "rgba(252, 252, 250, 0.72)", ":hover": "#FCFCFA" },
    backdropFilter: "blur(14px)",
    WebkitBackdropFilter: "blur(14px)",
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
  scrim: { display: { default: "none", [PHONE]: "block" }, position: "fixed", inset: 0, backgroundColor: "rgba(14, 14, 12, 0.32)", zIndex: 69 },
  panel: {
    zIndex: 70,
    boxSizing: "border-box",
    display: "grid",
    gap: 2,
    padding: 6,
    backgroundColor: "#FCFCFA",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    position: { default: "absolute", [PHONE]: "fixed" },
    top: { default: "calc(100% + 6px)", [PHONE]: "auto" },
    bottom: { default: "auto", [PHONE]: 0 },
    right: 0,
    left: { default: "auto", [PHONE]: 0 },
    minWidth: { default: 240, [PHONE]: 0 },
    borderRadius: { default: 14, [PHONE]: "28px 28px 0 0" },
    paddingBottom: { default: 6, [PHONE]: "calc(12px + env(safe-area-inset-bottom))" },
    animationName: { default: pop, [PHONE]: up },
    animationDuration: { default: "240ms", [REDUCE]: "0.01ms" },
    animationTimingFunction: "cubic-bezier(.32,.72,0,1)",
  },
  sheetTitle: {
    display: { default: "none", [PHONE]: "block" },
    margin: 0,
    paddingInline: 12,
    paddingTop: 10,
    paddingBottom: 6,
    fontSize: 13,
    color: "#6B6A64",
  },
  item: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    minHeight: { default: 40, [PHONE]: 50 },
    paddingBlock: 1,
    paddingInline: 10,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: { default: "transparent", ":hover": "#F0EFEA", ":focus-visible": "#F0EFEA" },
    color: "#0E0E0C",
    font: "inherit",
    fontSize: { default: 14, [PHONE]: 16 },
    textAlign: "left",
    cursor: "pointer",
    touchAction: "manipulation",
    outlineColor: "#A673EE",
    outlineOffset: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
    outlineWidth: 2,
  },
  icon: { width: 28, height: 28, display: "grid", placeItems: "center", borderRadius: 8, backgroundColor: "#F0EFEA" },
  text: { flexGrow: 1, display: "grid" },
  detail: { fontSize: 12, color: "#6B6A64" },
})

const fills = [s.fLead, s.fW1, s.fW2, s.fStripes, s.fW3, s.fW4] as const
