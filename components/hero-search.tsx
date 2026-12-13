"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState, type RefObject } from "react"
import { createPortal } from "react-dom"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import { SWATCHES } from "@/lib/colors"
import { setDocked, useDockSlot } from "@/lib/hero-dock"

const PHONE = "@media (max-width: 639px)"
const COMPACT = "@media (max-width: 1039px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"
// No keyboard to press the shortcut with: phones, and touch screens without a mouse.
const NO_KEYS = "@media (max-width: 639px), (hover: none)"

// Placeholder examples, one every few seconds; they show the kinds of words search knows.
const EXAMPLES = ["dark gauges", "compact tables", "Graphite sidebars", "line charts", "light KPI tiles", "Linen top bars", "tab bars", "roomy cards"]

type Shared = {
  query: string
  onQuery: (q: string) => void
  color: string
  onColor: (c: string) => void
  /** How many components each swatch would show, given the other filters. */
  colorCounts: Record<string, number>
}

type Props = Shared & { title: string; subtitle: string }

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(16px)" },
  to: { opacity: 1, transform: "none" },
})

/**
 * The home page's lead and its only search: one large field that filters the grid below, plus
 * search by color. Once the field scrolls under the top bar, a compact copy docks into the bar,
 * so search stays one tap away without a second search box on the page.
 */
export function HeroSearch({ title, subtitle, ...shared }: Props) {
  const [example, setExample] = useState(0)
  const [docked, setDockedState] = useState(false)
  // A search started in the bar stays in the bar: the hero folds away and the results start right
  // under it, however few there are. It comes back once the search is cleared and left.
  const [held, setHeld] = useState(false)
  const heldNow = useRef(false)
  const row = useRef<HTMLDivElement>(null)
  const heroInput = useRef<HTMLInputElement>(null)
  const dockInput = useRef<HTMLInputElement>(null)
  const dockFocused = useRef(false)
  const dockedNow = useRef(false)
  // When the field moves while someone is typing in it, which copy gets the focus and the caret.
  const handoff = useRef<{ to: "hero" | "dock"; caret: number } | null>(null)
  const slot = useDockSlot()
  const { query, color } = shared
  const searching = useRef(false)
  searching.current = !!query || (!!color && color !== "all")

  useEffect(() => {
    if (query || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const t = setInterval(() => setExample((i) => (i + 1) % EXAMPLES.length), 2600)
    return () => clearInterval(t)
  }, [query])

  // Docked once the hero field has gone under the bar. While someone types in the docked field it
  // stays put if fewer results make the page too short to keep the hero under the bar; scrolled
  // back up to the hero, it goes back down.
  useEffect(() => {
    const check = () => {
      const el = row.current
      if (!el) return
      const bar = document.querySelector("header")?.getBoundingClientRect().height ?? 72
      const bottom = el.getBoundingClientRect().bottom
      const short = document.documentElement.scrollHeight - window.innerHeight < bottom + window.scrollY - bar
      const next = heldNow.current || bottom <= bar || (dockFocused.current && short)
      if (next !== dockedNow.current) {
        dockedNow.current = next
        // The input being typed in moves; the other copy takes over the focus and the caret.
        const from = next ? heroInput.current : dockInput.current
        handoff.current =
          from && document.activeElement === from ? { to: next ? "dock" : "hero", caret: from.selectionStart ?? from.value.length } : null
        if (!next) dockFocused.current = false
      }
      setDockedState(next)
      setDocked(next)
    }
    check()
    window.addEventListener("scroll", check, { passive: true })
    window.addEventListener("resize", check)
    return () => {
      window.removeEventListener("scroll", check)
      window.removeEventListener("resize", check)
      setDocked(false)
    }
  }, [])

  useLayoutEffect(() => {
    const h = handoff.current
    if (!h) return
    handoff.current = null
    const el = (h.to === "dock" ? dockInput : heroInput).current
    if (!el) return
    el.focus({ preventScroll: true })
    el.setSelectionRange(h.caret, h.caret)
  }, [docked, slot])

  // ⌘K, Ctrl+K and "/" go to whichever field is on screen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && (e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault()
        ;(docked && slot ? dockInput : heroInput).current?.focus({ preventScroll: true })
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [docked, slot])

  // Searching from the bar holds it there; the hero folds away (see `held`) and the page goes back
  // to the top, so the first matches sit right under the bar and the filter row.
  const hold = () => {
    if (heldNow.current) return
    heldNow.current = true
    setHeld(true)
  }
  const release = () => {
    if (!heldNow.current || dockFocused.current || searching.current) return
    heldNow.current = false
    setHeld(false)
  }
  const onDockQuery = (q: string) => {
    shared.onQuery(q)
    if (q.trim()) hold()
    if (heldNow.current && window.scrollY > 0) window.scrollTo({ top: 0 })
  }
  const onDockColor = (c: string) => {
    shared.onColor(c)
    if (c && c !== "all") hold()
    if (heldNow.current && window.scrollY > 0) window.scrollTo({ top: 0 })
  }

  // Folding the hero away moves the results up by its height: start them at the top of the page.
  useLayoutEffect(() => {
    if (held) window.scrollTo({ top: 0 })
    window.dispatchEvent(new Event("scroll"))
  }, [held])

  // Cleared from outside the field (Browse's "Clear filters", the chip's remove button), the hold ends.
  useEffect(() => {
    if (!query && (!color || color === "all")) release()
  }, [query, color])

  const placeholder = `Search ${EXAMPLES[example]}`

  return (
    <section aria-labelledby="hero-title" {...stylex.props(styles.hero, held && styles.heroHeld)}>
      <h1 id="hero-title" {...stylex.props(styles.title)}>
        {title}
      </h1>
      <p {...stylex.props(styles.subtitle)}>{subtitle}</p>

      {/* While docked, the hero copy fades out, so it doesn't show through the frosted bar as a
          second field: the search reads as having moved up into the bar. */}
      <div ref={row} {...stylex.props(styles.heroRow, docked && slot && styles.heroRowDocked)}>
        <Controls {...shared} size="hero" placeholder={placeholder} inputRef={heroInput} hidden={docked && !!slot} />
      </div>

      {docked && slot
        ? createPortal(
            <div {...stylex.props(styles.dockRow)}>
              <Controls
                {...shared}
                onQuery={onDockQuery}
                onColor={onDockColor}
                size="dock"
                // The dock can be under 200px wide on phones; the cycling examples stay in the hero.
                placeholder="Search"
                inputRef={dockInput}
                onFocusChange={(f) => {
                  dockFocused.current = f
                  if (f) return
                  release()
                  window.dispatchEvent(new Event("scroll"))
                }}
              />
            </div>,
            slot,
          )
        : null}
    </section>
  )
}

type ControlsProps = Shared & {
  size: "hero" | "dock"
  placeholder: string
  inputRef: RefObject<HTMLInputElement | null>
  /** The hero copy, while the docked one stands in for it: out of the tab order. */
  hidden?: boolean
  onFocusChange?: (focused: boolean) => void
}

/** The field, the color button and its swatches, at hero size or at top-bar size. */
function Controls({ size, placeholder, inputRef, hidden, onFocusChange, query, onQuery, color, onColor, colorCounts }: ControlsProps) {
  const [open, setOpen] = useState(false)
  const [focused, setFocused] = useState(false)
  const [mac, setMac] = useState(true)
  const wrap = useRef<HTMLDivElement>(null)
  const popId = useId()
  const inputId = useId()
  const chosen = SWATCHES.find((s) => s.id === color)
  const dock = size === "dock"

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

  useEffect(() => {
    if (hidden) setOpen(false)
  }, [hidden])

  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform))
  }, [])

  return (
    <div
      ref={wrap}
      role="search"
      inert={hidden || undefined}
      onFocus={() => {
        setFocused(true)
        onFocusChange?.(true)
      }}
      onBlur={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node | null)) return
        setFocused(false)
        onFocusChange?.(false)
      }}
      {...stylex.props(styles.searchRow, dock && styles.searchRowDock)}
    >
      {/* The label points at the input by id: otherwise, with a color chosen, the chip's remove
          button would be the label's control and a click on the pill would clear the color. */}
      <label htmlFor={inputId} {...stylex.props(styles.field, dock && styles.fieldDock)}>
        <HugeiconsIcon icon={Search01Icon} size={dock ? 17 : 20} strokeWidth={1.6} {...stylex.props(styles.icon)} />
        {chosen ? (
          <span {...stylex.props(styles.chip, dock && styles.chipDock)}>
            <span {...stylex.props(styles.chipDot)} style={{ backgroundColor: chosen.hex }} />
            <span {...stylex.props(dock && styles.chipLabelDock)}>{chosen.label}</span>
            <button type="button" onClick={() => onColor("all")} aria-label={`Remove ${chosen.label}`} {...stylex.props(styles.chipX)}>
              <HugeiconsIcon icon={Cancel01Icon} size={13} strokeWidth={1.8} />
            </button>
          </span>
        ) : null}
        <input
          id={inputId}
          ref={inputRef}
          aria-label="Search components"
          type="text"
          inputMode="search"
          enterKeyHint="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={placeholder}
          aria-keyshortcuts="Meta+K Control+K /"
          autoComplete="off"
          spellCheck={false}
          {...stylex.props(styles.input, dock && styles.inputDock)}
        />
        {query ? (
          <button type="button" onClick={() => onQuery("")} aria-label="Clear search" {...stylex.props(styles.clear, dock && styles.clearDock)}>
            <HugeiconsIcon icon={Cancel01Icon} size={dock ? 15 : 16} strokeWidth={1.7} />
          </button>
        ) : dock && !focused ? (
          // The bar's search used to be the ⌘K button; the docked field keeps the hint.
          <kbd aria-hidden {...stylex.props(styles.kbd)}>
            {mac ? "⌘K" : "Ctrl K"}
          </kbd>
        ) : null}
      </label>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={popId}
        aria-label="Search by color"
        {...stylex.props(styles.colorButton, dock && styles.colorButtonDock)}
      >
        <span {...stylex.props(styles.wheel, dock && styles.wheelDock)} />
      </button>

      {open ? (
        <div id={popId} role="group" aria-label="Search by color" {...stylex.props(styles.popover, dock && styles.popoverDock)}>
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
  heroRow: {
    width: "min(680px, 100%)",
    marginTop: { default: 32, [PHONE]: 24 },
    transitionProperty: "opacity",
    transitionDuration: "200ms",
  },
  heroRowDocked: { opacity: 0 },
  heroHeld: { display: "none" },
  searchRow: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: 8,
    width: "100%",
  },
  searchRowDock: { gap: 6 },
  // The docked copy rises into the bar from below, where the hero field went.
  dockRow: {
    width: "100%",
    animationName: { default: rise, [REDUCED]: "none" },
    animationDuration: "280ms",
    animationTimingFunction: "cubic-bezier(0.32, 0.72, 0, 1)",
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
  fieldDock: {
    gap: 8,
    height: { default: 40, [PHONE]: 36 },
    paddingLeft: 14,
    paddingRight: 4,
    borderColor: "transparent",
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
  // 16px on phones and other touch screens (an iPhone on its side is wider than PHONE), so iOS
  // doesn't zoom into the field.
  inputDock: { fontSize: { default: 14, [PHONE]: 16, "@media (pointer: coarse)": 16 } },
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
    // Inside the pill, which already shows that the field has focus.
    outlineOffset: { default: null, ":focus-visible": -2 },
  },
  clearDock: { width: 30, height: 30 },
  kbd: {
    display: { default: "inline-flex", [NO_KEYS]: "none" },
    flexShrink: 0,
    alignItems: "center",
    paddingInline: 10,
    fontFamily: "inherit",
    fontSize: 12,
    color: "var(--k-faint)",
    pointerEvents: "none",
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
  chipDock: { height: 26, fontSize: 12 },
  // In the bar the color's dot says enough; the name returns on wider screens.
  chipLabelDock: { display: { default: "inline", [COMPACT]: "none" } },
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
    outlineOffset: { default: null, ":focus-visible": -2 },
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
  colorButtonDock: {
    width: { default: 40, [PHONE]: 36 },
    height: { default: 40, [PHONE]: 36 },
    borderColor: "transparent",
  },
  wheel: {
    width: 22,
    height: 22,
    borderRadius: 999,
    backgroundImage: "conic-gradient(#e5484d, #ffb224, #f5d90a, #30a46c, #05a2c2, #3e63dd, #ab4aba, #e5484d)",
  },
  wheelDock: { width: 18, height: 18 },
  popover: {
    position: "absolute",
    top: "calc(100% + 8px)",
    right: 0,
    zIndex: 15,
    width: "min(400px, calc(100vw - 24px))",
    padding: 16,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 20,
    backgroundColor: "var(--k-canvas)",
    textAlign: "left",
  },
  // In the bar the field sits left of center on tablets and fills the bar on phones, so the
  // panel opens from the field's left edge, and on phones spans the screen under the bar.
  popoverDock: {
    position: { default: "absolute", [PHONE]: "fixed" },
    top: { default: "calc(100% + 8px)", [PHONE]: 64 },
    left: { default: "auto", [COMPACT]: 0, [PHONE]: 12 },
    right: { default: 0, [COMPACT]: "auto", [PHONE]: 12 },
    width: { default: "min(400px, calc(100vw - 24px))", [PHONE]: "auto" },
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
})
