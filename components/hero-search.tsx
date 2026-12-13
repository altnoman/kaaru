"use client"

import { useEffect, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import { SWATCHES } from "@/lib/colors"

const PHONE = "@media (max-width: 639px)"

// Placeholder examples, one every few seconds; they show the kinds of words search knows.
const EXAMPLES = ["dark gauges", "compact tables", "Graphite sidebars", "line charts", "light KPI tiles", "Linen top bars", "tab bars", "roomy cards"]

type Props = {
  title: string
  subtitle: string
  query: string
  onQuery: (q: string) => void
  color: string
  onColor: (c: string) => void
  /** How many components each swatch would show, given the other filters. */
  colorCounts: Record<string, number>
}

/** The home page's lead: one large search field that filters the grid below, plus search by color. */
export function HeroSearch({ title, subtitle, query, onQuery, color, onColor, colorCounts }: Props) {
  const [example, setExample] = useState(0)
  const [open, setOpen] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  const chosen = SWATCHES.find((s) => s.id === color)

  useEffect(() => {
    if (query || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const t = setInterval(() => setExample((i) => (i + 1) % EXAMPLES.length), 2600)
    return () => clearInterval(t)
  }, [query])

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <section aria-labelledby="hero-title" {...stylex.props(styles.hero)}>
      <h1 id="hero-title" {...stylex.props(styles.title)}>
        {title}
      </h1>
      <p {...stylex.props(styles.subtitle)}>{subtitle}</p>

      <div ref={wrap} role="search" {...stylex.props(styles.searchRow)}>
        <label {...stylex.props(styles.field)}>
          <HugeiconsIcon icon={Search01Icon} size={20} strokeWidth={1.6} {...stylex.props(styles.icon)} />
          {chosen ? (
            <span {...stylex.props(styles.chip)}>
              <span {...stylex.props(styles.chipDot)} style={{ backgroundColor: chosen.hex }} />
              {chosen.label}
              <button type="button" onClick={() => onColor("all")} aria-label={`Remove ${chosen.label}`} {...stylex.props(styles.chipX)}>
                <HugeiconsIcon icon={Cancel01Icon} size={13} strokeWidth={1.8} />
              </button>
            </span>
          ) : null}
          <span {...stylex.props(styles.srOnly)}>Search components</span>
          <input
            type="text"
            inputMode="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder={`Search ${EXAMPLES[example]}`}
            autoComplete="off"
            spellCheck={false}
            {...stylex.props(styles.input)}
          />
          {query ? (
            <button type="button" onClick={() => onQuery("")} aria-label="Clear search" {...stylex.props(styles.clear)}>
              <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={1.7} />
            </button>
          ) : null}
        </label>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="color-search"
          aria-label="Search by color"
          {...stylex.props(styles.colorButton)}
        >
          <span {...stylex.props(styles.wheel)} />
        </button>

        {open ? (
          <div id="color-search" role="group" aria-label="Search by color" {...stylex.props(styles.popover)}>
            <p {...stylex.props(styles.popTitle)}>Search by color</p>
            <div {...stylex.props(styles.swatches)}>
              {SWATCHES.map((s) => {
                const n = colorCounts[s.id] ?? 0
                const on = s.id === color
                return (
                  <button
                    key={s.id}
                    type="button"
                    disabled={!n && !on}
                    aria-pressed={on}
                    aria-label={`${s.label}, ${n} ${n === 1 ? "component" : "components"}`}
                    onClick={() => {
                      onColor(on ? "all" : s.id)
                      setOpen(false)
                    }}
                    {...stylex.props(styles.swatch)}
                  >
                    <span {...stylex.props(styles.disc, s.id === "neutral" && styles.discNeutral)} style={{ backgroundColor: s.hex }}>
                      {on ? <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={2} color="#fff" /> : null}
                    </span>
                    <span {...stylex.props(styles.swatchLabel)}>{s.label}</span>
                    <span {...stylex.props(styles.swatchCount)}>{n}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  )
}

const styles = stylex.create({
  hero: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    paddingTop: { default: 40, [PHONE]: 8 },
    paddingBottom: { default: 56, [PHONE]: 32 },
  },
  title: {
    margin: 0,
    fontSize: { default: 48, [PHONE]: 32 },
    lineHeight: { default: "52px", [PHONE]: "38px" },
    fontWeight: 500,
    letterSpacing: "-0.02em",
    textWrap: "balance",
  },
  subtitle: {
    margin: 0,
    marginTop: 12,
    maxWidth: 560,
    fontSize: { default: 16, [PHONE]: 15 },
    lineHeight: "24px",
    color: "var(--k-muted)",
    textWrap: "pretty",
  },
  searchRow: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: 8,
    width: "min(680px, 100%)",
    marginTop: { default: 32, [PHONE]: 24 },
  },
  field: {
    flex: 1,
    minWidth: 0,
    display: "flex",
    alignItems: "center",
    gap: 10,
    height: { default: 56, [PHONE]: 48 },
    paddingLeft: 20,
    paddingRight: 8,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line)",
    borderRadius: 999,
    backgroundColor: "var(--k-fill)",
    cursor: "text",
    ":focus-within": { borderColor: "var(--k-line-strong)", backgroundColor: "var(--k-canvas)" },
  },
  icon: { flexShrink: 0, color: "var(--k-muted)" },
  input: {
    flex: 1,
    minWidth: 0,
    height: "100%",
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "var(--k-text)",
    font: "inherit",
    fontSize: { default: 17, [PHONE]: 16 },
    outline: "none",
    "::placeholder": { color: "var(--k-faint)" },
  },
  clear: {
    flexShrink: 0,
    display: "inline-grid",
    placeItems: "center",
    width: 36,
    height: 36,
    padding: 0,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-muted)",
    cursor: "pointer",
  },
  chip: {
    flexShrink: 0,
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 30,
    paddingLeft: 8,
    paddingRight: 2,
    borderRadius: 999,
    backgroundColor: "var(--k-tint)",
    fontSize: 13,
    fontWeight: 500,
  },
  chipDot: { width: 12, height: 12, borderRadius: 999 },
  chipX: {
    display: "inline-grid",
    placeItems: "center",
    width: 24,
    height: 24,
    padding: 0,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-muted)",
    cursor: "pointer",
  },
  colorButton: {
    flexShrink: 0,
    display: "inline-grid",
    placeItems: "center",
    width: { default: 56, [PHONE]: 48 },
    height: { default: 56, [PHONE]: 48 },
    padding: 0,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line)",
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    cursor: "pointer",
  },
  wheel: {
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundImage: "conic-gradient(#e5484d, #ffb224, #f5d90a, #30a46c, #05a2c2, #3e63dd, #ab4aba, #e5484d)",
  },
  popover: {
    position: "absolute",
    top: "calc(100% + 8px)",
    right: 0,
    zIndex: 15,
    width: "min(400px, 100%)",
    padding: 16,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 20,
    backgroundColor: "var(--k-canvas)",
    textAlign: "left",
  },
  popTitle: { margin: 0, marginBottom: 12, fontSize: 13, color: "var(--k-muted)" },
  swatches: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(84px, 1fr))", gap: 4 },
  swatch: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 4,
    paddingBlock: 8,
    borderWidth: 0,
    borderRadius: 14,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    color: "var(--k-text)",
    font: "inherit",
    cursor: { default: "pointer", ":disabled": "default" },
    opacity: { default: 1, ":disabled": 0.35 },
  },
  disc: { display: "inline-grid", placeItems: "center", width: 32, height: 32, borderRadius: 999 },
  discNeutral: { backgroundImage: "linear-gradient(135deg, #f1f1f0 0%, #f1f1f0 50%, #2a2a2a 50%, #2a2a2a 100%)" },
  swatchLabel: { fontSize: 12, lineHeight: "16px" },
  swatchCount: { fontSize: 11, lineHeight: "14px", color: "var(--k-faint)", fontVariantNumeric: "tabular-nums" },
  srOnly: {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
    clipPath: "inset(50%)",
    whiteSpace: "nowrap",
  },
})
