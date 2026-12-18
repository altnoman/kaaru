"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState, type RefObject } from "react"
import { createPortal } from "react-dom"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Cancel01Icon, ImageUpload01Icon, ScanImageIcon, Search01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import { warmUp } from "@/lib/visual-search"
import { hexToHsv, hsvToHex, imageColors, isHex, isImage, readImage, SWATCHES } from "@/lib/colors"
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
  /** The same count for any #rrggbb, for the free color picker. */
  countColor: (c: string) => number
  /** An image was read: its main colors and light or dark at once, and the picture for a closer read. */
  onImage: (r: ImageRead) => void
}

type Props = Shared & { title: string; subtitle: string }

export type ImageRead = { colors: string[]; theme: "light" | "dark"; img: HTMLImageElement }

// A band of light crosses the example word from its start to its end.
const sweep = stylex.keyframes({
  "0%": { backgroundPosition: "100% 0" },
  "70%": { backgroundPosition: "0% 0" },
  "100%": { backgroundPosition: "0% 0" },
})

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

  // With motion, each example moves on when its light sweep ends (onExampleDone); with reduced
  // motion there is no sweep, so a timer moves them on.
  useEffect(() => {
    if (query || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const t = setInterval(() => setExample((i) => (i + 1) % EXAMPLES.length), 3000)
    return () => clearInterval(t)
  }, [query])
  const nextExample = () => setExample((i) => (i + 1) % EXAMPLES.length)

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
        <Controls
          {...shared}
          size="hero"
          placeholder={placeholder}
          inputRef={heroInput}
          hidden={docked && !!slot}
          example={EXAMPLES[example]}
          // While docked, the bar's copy moves the examples on; two would skip every other one.
          onExampleDone={docked && slot ? undefined : nextExample}
        />
      </div>

      {docked && slot
        ? createPortal(
            <div {...stylex.props(styles.dockRow)}>
              <Controls
                {...shared}
                onQuery={onDockQuery}
                onColor={onDockColor}
                size="dock"
                placeholder="Search"
                // The same cycling example as the hero, at the bar's size; on a narrow bar it clips.
                example={EXAMPLES[example]}
                onExampleDone={nextExample}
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
  /** Hero only: the example word in "Search ‘example’", lit from start to end, then the next. */
  example?: string
  onExampleDone?: () => void
}

/** The field, the image and color buttons and their panels, at hero size or at top-bar size. */
function Controls({
  size,
  placeholder,
  inputRef,
  hidden,
  onFocusChange,
  query,
  onQuery,
  color,
  onColor,
  colorCounts,
  countColor,
  onImage,
  example,
  onExampleDone,
}: ControlsProps) {
  const [panel, setPanel] = useState<null | "color" | "image">(null)
  const [focused, setFocused] = useState(false)
  const [mac, setMac] = useState(true)
  const wrap = useRef<HTMLDivElement>(null)
  const popId = useId()
  const inputId = useId()
  const swatch = SWATCHES.find((s) => s.id === color)
  const { thumb, name: imageName } = useThumb()
  const image = isImage(color)
  const chosen = swatch
    ? { label: swatch.label, hex: swatch.hex }
    : isHex(color)
      ? { label: color.toUpperCase(), hex: color }
      : image
        ? { label: "Image", hex: imageColors(color)[0] ?? "var(--k-faint)" }
        : null
  const dock = size === "dock"

  useEffect(() => {
    if (!panel) return
    const onDown = (e: PointerEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setPanel(null)
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null)
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [panel])

  useEffect(() => {
    if (hidden) setPanel(null)
  }, [hidden])

  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform))
  }, [])

  // Delete or Backspace takes the searched image away when nothing else would use the key: away
  // from any field, menu or dialog. In the search field itself, onInputKey below handles it.
  useEffect(() => {
    if (!image || hidden) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== "Delete" && e.key !== "Backspace") || e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return
      const t = e.target as HTMLElement | null
      if (t?.closest("input, textarea, select, [contenteditable], [role=dialog], [role=menu], [role=listbox]")) return
      e.preventDefault()
      onColor("all")
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [image, hidden, onColor])

  // In the field, Delete or Backspace with the caret at the very start takes the chip before it
  // away (an image or a color), as in any field that holds tokens.
  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if ((e.key !== "Delete" && e.key !== "Backspace") || !chosen) return
    const el = e.currentTarget
    if (el.selectionStart !== 0 || el.selectionEnd !== 0) return
    if (e.key === "Delete" && el.value) return
    e.preventDefault()
    onColor("all")
  }

  const toggle = (p: "color" | "image") => setPanel((o) => (o === p ? null : p))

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
        {chosen && image ? (
          // Just the picture in its own small frame; hovering it (or focusing it) shows the remove ✕
          // over it. On touch screens, which can't hover, the ✕ stays shown.
          <span {...stylex.props(styles.chip, styles.chipImage, dock && styles.chipImageDock)}>
            {thumb ? (
              <img src={thumb} alt="" {...stylex.props(styles.imageThumb)} />
            ) : (
              <span {...stylex.props(styles.imageDots)}>
                {imageColors(color).map((c) => (
                  <span key={c} {...stylex.props(styles.chipDot, styles.chipDotSmall)} style={{ backgroundColor: c }} />
                ))}
              </span>
            )}
            <button
              type="button"
              onClick={() => onColor("all")}
              aria-label={`Remove image${imageName ? `: ${imageName}` : ""}`}
              data-tip="Remove image"
              {...stylex.props(styles.imageX, dock && styles.imageXDock)}
            >
              <HugeiconsIcon icon={Cancel01Icon} size={dock ? 13 : 15} strokeWidth={2} />
            </button>
          </span>
        ) : chosen ? (
          <span {...stylex.props(styles.chip, dock && styles.chipDock)}>
            <span {...stylex.props(styles.chipDot)} style={{ backgroundColor: chosen.hex }} />
            <span {...stylex.props(dock && styles.chipLabelDock)}>{chosen.label}</span>
            <button type="button" onClick={() => onColor("all")} aria-label={`Remove ${chosen.label}`} data-tip="Remove color" {...stylex.props(styles.chipX)}>
              <HugeiconsIcon icon={Cancel01Icon} size={13} strokeWidth={1.8} />
            </button>
          </span>
        ) : null}
        <span {...stylex.props(styles.inputWrap)}>
          <input
            id={inputId}
            ref={inputRef}
            aria-label="Search components"
            type="text"
            inputMode="search"
            enterKeyHint="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            onKeyDown={onInputKey}
            placeholder={example ? "" : placeholder}
            aria-keyshortcuts="Meta+K Control+K /"
            autoComplete="off"
            spellCheck={false}
            {...stylex.props(styles.input, dock && styles.inputDock)}
          />
          {example && !query ? (
            <span aria-hidden {...stylex.props(styles.hint, dock && styles.hintDock)}>
              Search ‘
              <span key={example} onAnimationEnd={onExampleDone} {...stylex.props(styles.shine)}>
                {example}
              </span>
              ’
            </span>
          ) : null}
        </span>
        {query ? (
          <button type="button" onClick={() => onQuery("")} aria-label="Clear search" data-tip="" {...stylex.props(styles.clear, dock && styles.clearDock)}>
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
        onClick={() => toggle("image")}
        aria-expanded={panel === "image"}
        aria-controls={popId}
        aria-label="Search by image"
        data-tip="Search by image"
        {...stylex.props(styles.colorButton, dock && styles.colorButtonDock, dock && styles.imageButtonDock, panel === "image" && styles.buttonOn)}
      >
        <HugeiconsIcon icon={ScanImageIcon} size={dock ? 18 : 22} strokeWidth={1.6} />
      </button>

      <button
        type="button"
        onClick={() => toggle("color")}
        aria-expanded={panel === "color"}
        aria-controls={popId}
        aria-label="Search by color"
        data-tip="Search by color"
        {...stylex.props(styles.colorButton, dock && styles.colorButtonDock, panel === "color" && styles.buttonOn)}
      >
        <span {...stylex.props(styles.wheel, dock && styles.wheelDock)} />
      </button>

      {panel === "color" ? (
        <div id={popId} role="group" aria-label="Search by color" {...stylex.props(styles.popover, dock && styles.popoverDock)}>
          <ColorPanel
            color={color}
            colorCounts={colorCounts}
            countColor={countColor}
            onPick={(c) => {
              onColor(c)
              setPanel(null)
            }}
          />
        </div>
      ) : null}

      {panel === "image" ? (
        <div id={popId} role="group" aria-label="Search by image" {...stylex.props(styles.popover, styles.popoverWide, dock && styles.popoverDock)}>
          <ImagePanel
            onImage={(r) => {
              onImage(r)
              setPanel(null)
            }}
          />
        </div>
      ) : null}
    </div>
  )
}

/** Quick colors as a row of dots, then a free picker: saturation and brightness, hue, hex. */
function ColorPanel({
  color,
  colorCounts,
  countColor,
  onPick,
}: {
  color: string
  colorCounts: Record<string, number>
  countColor: (c: string) => number
  onPick: (c: string) => void
}) {
  const start = hexToHsv(isHex(color) ? color : SWATCHES.find((s) => s.id === color)?.hex ?? "#e5484d")
  const [hsv, setHsv] = useState(start)
  const [typed, setTyped] = useState<string | null>(null)
  const area = useRef<HTMLDivElement>(null)
  const hex = hsvToHex(hsv.h, hsv.s, hsv.v)
  const n = countColor(hex)

  const fromPointer = (e: React.PointerEvent) => {
    const r = area.current?.getBoundingClientRect()
    if (!r) return
    const s = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
    const v = 1 - Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
    setHsv((p) => ({ ...p, s, v }))
    setTyped(null)
  }

  const onAreaKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.02
    const d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[e.key]
    if (!d) return
    e.preventDefault()
    setHsv((p) => ({ ...p, s: Math.min(1, Math.max(0, p.s + d[0])), v: Math.min(1, Math.max(0, p.v + d[1])) }))
    setTyped(null)
  }

  return (
    <>
      <p {...stylex.props(styles.popTitle)}>Search by color</p>
      <div {...stylex.props(styles.dots)}>
        {SWATCHES.map((s) => {
          const count = colorCounts[s.id] ?? 0
          const on = s.id === color
          return (
            <button
              key={s.id}
              type="button"
              disabled={!count && !on}
              aria-pressed={on}
              data-tip={`${s.label} · ${count}`}
              aria-label={`${s.label}, ${count} ${count === 1 ? "component" : "components"}`}
              onClick={() => onPick(on ? "all" : s.id)}
              {...stylex.props(styles.dot)}
            >
              <span {...stylex.props(styles.dotFill, s.id === "neutral" && styles.discNeutral)} style={{ backgroundColor: s.hex }}>
                {on ? <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2} color="#fff" /> : null}
              </span>
            </button>
          )
        })}
      </div>

      <div
        ref={area}
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuetext={hex}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          fromPointer(e)
        }}
        onPointerMove={(e) => e.buttons && fromPointer(e)}
        onKeyDown={onAreaKey}
        {...stylex.props(styles.area)}
        style={{ backgroundColor: `hsl(${hsv.h} 100% 50%)` }}
      >
        <span {...stylex.props(styles.areaWhite)} />
        <span {...stylex.props(styles.areaBlack)} />
        <span {...stylex.props(styles.knob)} style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, backgroundColor: hex }} />
      </div>

      <input
        type="range"
        min={0}
        max={359}
        value={Math.round(hsv.h)}
        aria-label="Hue"
        onChange={(e) => {
          setHsv((p) => ({ ...p, h: Number(e.target.value) }))
          setTyped(null)
        }}
        {...stylex.props(styles.hue)}
      />

      <div {...stylex.props(styles.pickRow)}>
        <label {...stylex.props(styles.hexField)}>
          <span {...stylex.props(styles.hexDot)} style={{ backgroundColor: hex }} />
          <input
            aria-label="Hex color"
            value={typed ?? hex.toUpperCase()}
            maxLength={7}
            spellCheck={false}
            onChange={(e) => {
              const v = e.target.value.trim()
              setTyped(v)
              const full = v.startsWith("#") ? v : `#${v}`
              if (isHex(full)) setHsv(hexToHsv(full.toLowerCase()))
            }}
            onKeyDown={(e) => e.key === "Enter" && n > 0 && onPick(hex)}
            {...stylex.props(styles.hexInput)}
          />
        </label>
        <span {...stylex.props(styles.pickCount)}>
          {n} {n === 1 ? "component" : "components"}
        </span>
        <button type="button" disabled={n === 0} onClick={() => onPick(hex)} {...stylex.props(styles.add)}>
          Search
        </button>
      </div>
    </>
  )
}

/**
 * Two small pictures, one tilted behind the other: a screenshot of a dashboard in front and a
 * color swatch behind, the two things the search reads from an image.
 */
function DropArt() {
  return (
    <span aria-hidden {...stylex.props(styles.art)}>
      <span {...stylex.props(styles.artBack)} />
      <span {...stylex.props(styles.artFront)}>
        <span {...stylex.props(styles.artSide)}>
          <span {...stylex.props(styles.artDot)} />
          <span {...stylex.props(styles.artLine)} />
          <span {...stylex.props(styles.artLine)} />
          <span {...stylex.props(styles.artLine)} />
        </span>
        <span {...stylex.props(styles.artMain)}>
          <span {...stylex.props(styles.artHead)} />
          <span {...stylex.props(styles.artBars)}>
            {[40, 70, 55, 90, 64].map((h, i) => (
              <span key={i} {...stylex.props(styles.artBar, i === 3 && styles.artBarOn)} style={{ height: `${h}%` }} />
            ))}
          </span>
        </span>
      </span>
      <span {...stylex.props(styles.artBadge)}>
        <HugeiconsIcon icon={ImageUpload01Icon} size={14} strokeWidth={1.8} />
      </span>
    </span>
  )
}

/** Drop, paste or choose an image; its main color and light or dark become the filters. */
const THUMB_KEY = "kaaru:image"

const NAME_KEY = "kaaru:image-name"

/**
 * A readable name for the searched image, shown in the search bar: the file's own name without
 * its extension, or "Pasted image" for a paste or a generic name like "image.png".
 */
function nameOf(f: File) {
  const stem = f.name.replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ").trim()
  return !stem || /^(image|blob|untitled|clipboard)$/i.test(stem) ? "Pasted image" : stem
}

/** The last searched image's thumbnail and name, kept for this tab. */
function useThumb() {
  const [thumb, setThumb] = useState("")
  const [name, setName] = useState("")
  useEffect(() => {
    const load = () => {
      try {
        setThumb(sessionStorage.getItem(THUMB_KEY) ?? "")
        setName(sessionStorage.getItem(NAME_KEY) ?? "")
      } catch {}
    }
    load()
    window.addEventListener(THUMB_KEY, load)
    return () => window.removeEventListener(THUMB_KEY, load)
  }, [])
  return { thumb, name }
}

function ImagePanel({ onImage }: { onImage: (r: ImageRead) => void }) {
  // The image model starts loading as soon as the panel opens, so it is often ready by the drop.
  useEffect(() => warmUp(), [])
  const [over, setOver] = useState(false)
  const [error, setError] = useState("")
  const file = useRef<HTMLInputElement>(null)

  const read = (f: File | null | undefined) => {
    if (!f || !f.type.startsWith("image/")) {
      setError("That isn't an image. Try a PNG, JPG, WebP or GIF.")
      return
    }
    const url = URL.createObjectURL(f)
    const img = new Image()
    img.onload = () => {
      const read = readImage(img)
      // The chip shows the picture; it lives for the tab, not in the link.
      try {
        sessionStorage.setItem(THUMB_KEY, read.thumb)
        sessionStorage.setItem(NAME_KEY, nameOf(f))
      } catch {}
      window.dispatchEvent(new Event(THUMB_KEY))
      onImage({ colors: read.colors, theme: read.theme, img })
      URL.revokeObjectURL(url)
    }
    img.onerror = () => {
      setError("That image couldn't be opened.")
      URL.revokeObjectURL(url)
    }
    img.src = url
  }

  // Pasting an image anywhere works while the panel is open.
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = [...(e.clipboardData?.items ?? [])].find((i) => i.type.startsWith("image/"))
      if (!item) return
      e.preventDefault()
      read(item.getAsFile())
    }
    document.addEventListener("paste", onPaste)
    return () => document.removeEventListener("paste", onPaste)
  })

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        read(e.dataTransfer.files[0])
      }}
      {...stylex.props(styles.drop, over && styles.dropOver)}
    >
      <DropArt />
      <p {...stylex.props(styles.dropTitle)}>Find components that look like an image</p>
      <p {...stylex.props(styles.dropText)}>
        Drag and drop or paste an image here, or{" "}
        <button type="button" onClick={() => file.current?.click()} {...stylex.props(styles.dropLink)}>
          choose a file
        </button>
      </p>
      <p {...stylex.props(styles.dropNote)}>Names the part it shows and finds look-alikes. A full screen is split into its parts.</p>
      {error ? (
        <p role="alert" {...stylex.props(styles.dropError)}>
          {error}
        </p>
      ) : null}
      <input ref={file} type="file" accept="image/*" hidden onChange={(e) => read(e.target.files?.[0])} />
    </div>
  )
}

const styles = stylex.create({
  // One line; a long file name ends in an ellipsis instead of pushing the field away.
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
  chipLabelDock: { display: { default: "inline-block", [COMPACT]: "none" } },
  chipDot: { width: 12, height: 12, borderRadius: 999 },
  chipDotSmall: { width: 8, height: 8, marginLeft: -2 },
  // The image chip: the same tinted frame, holding only the picture. Longhands, so the chip's
  // own left and right padding don't win over an even frame.
  chipImage: { position: "relative", paddingBlock: 3, paddingLeft: 3, paddingRight: 3, gap: 0, borderRadius: 10 },
  chipImageDock: { paddingBlock: 2, paddingLeft: 2, paddingRight: 2, borderRadius: 8 },
  imageThumb: { display: "block", height: "100%", aspectRatio: "4 / 3", borderRadius: { default: 7 }, objectFit: "cover" },
  imageXDock: { inset: 2, borderRadius: 6 },
  imageDots: { display: "inline-flex", alignItems: "center", gap: 4, height: "100%", paddingInline: 6 },
  // Covers the picture; its ✕ and a soft dark wash appear on hover or keyboard focus.
  imageX: {
    position: "absolute",
    inset: 3,
    display: "grid",
    placeItems: "center",
    padding: 0,
    borderWidth: 0,
    borderRadius: 7,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    color: "#fff",
    cursor: "pointer",
    opacity: { default: 0, ":hover": 1, ":focus-visible": 1, "@media (hover: none)": 1 },
    transitionProperty: "opacity",
    transitionDuration: "120ms",
    outlineOffset: { default: null, ":focus-visible": 2 },
  },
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
  // Panels open under the whole search row, from the field's left edge to the last button.
  popover: {
    position: "absolute",
    top: "calc(100% + 8px)",
    left: 0,
    right: 0,
    zIndex: 15,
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
    left: { default: 0, [PHONE]: 12 },
    right: { default: 0, [PHONE]: 12 },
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
  inputWrap: { position: "relative", flex: 1, minWidth: 0, height: "100%", display: "flex" },
  hint: {
    position: "absolute",
    inset: 0,
    display: "flex",
    alignItems: "center",
    pointerEvents: "none",
    whiteSpace: "nowrap",
    overflow: "hidden",
    color: "var(--k-faint)",
    fontSize: { default: 17, [PHONE]: 16 },
  },
  hintDock: { fontSize: { default: 14, [PHONE]: 16, "@media (pointer: coarse)": 16 } },
  shine: {
    color: "transparent",
    backgroundImage: "linear-gradient(90deg, var(--k-faint) 0%, var(--k-faint) 38%, var(--k-text) 50%, var(--k-faint) 62%, var(--k-faint) 100%)",
    backgroundSize: "300% 100%",
    backgroundPosition: "100% 0",
    backgroundClip: "text",
    WebkitBackgroundClip: "text",
    animationName: { default: sweep, [REDUCED]: "none" },
    animationDuration: "2.4s",
    animationTimingFunction: "ease-in-out",
    animationFillMode: "both",
  },
  buttonOn: { backgroundColor: "var(--k-fill-hover)", borderColor: "var(--k-line-strong)" },
  // In the bar, image search waits for a wider screen; the hero always has it.
  imageButtonDock: { display: { default: "inline-grid", [COMPACT]: "none" } },
  popoverWide: { padding: 8 },
  dots: { display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 14 },
  dot: {
    display: "inline-grid",
    placeItems: "center",
    width: 32,
    height: 32,
    padding: 0,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    cursor: { default: "pointer", ":disabled": "default" },
    opacity: { default: 1, ":disabled": 0.3 },
  },
  dotFill: { display: "inline-grid", placeItems: "center", width: 24, height: 24, borderRadius: 999 },
  area: {
    position: "relative",
    height: 200,
    borderRadius: 14,
    overflow: "hidden",
    cursor: "crosshair",
    touchAction: "none",
    ":focus-visible": { outline: "2px solid var(--k-focus)", outlineOffset: 2 },
  },
  areaWhite: { position: "absolute", inset: 0, backgroundImage: "linear-gradient(to right, #fff, rgba(255,255,255,0))" },
  areaBlack: { position: "absolute", inset: 0, backgroundImage: "linear-gradient(to top, #000, rgba(0,0,0,0))" },
  knob: {
    position: "absolute",
    width: 18,
    height: 18,
    marginLeft: -9,
    marginTop: -9,
    borderRadius: 999,
    borderWidth: 2,
    borderStyle: "solid",
    borderColor: "#fff",
    pointerEvents: "none",
  },
  hue: {
    appearance: "none",
    width: "100%",
    height: 14,
    marginTop: 12,
    marginBottom: 0,
    borderRadius: 999,
    backgroundImage: "linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)",
    cursor: "pointer",
    outline: { default: "none", ":focus-visible": "2px solid var(--k-focus)" },
    outlineOffset: 2,
    "::-webkit-slider-thumb": {
      appearance: "none",
      width: 10,
      height: 18,
      borderRadius: 999,
      borderWidth: 2,
      borderStyle: "solid",
      borderColor: "#fff",
      backgroundColor: "transparent",
    },
    "::-moz-range-thumb": {
      width: 10,
      height: 18,
      borderRadius: 999,
      borderWidth: 2,
      borderStyle: "solid",
      borderColor: "#fff",
      backgroundColor: "transparent",
    },
  },
  pickRow: { display: "flex", alignItems: "center", gap: 8, marginTop: 14 },
  hexField: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    height: 40,
    paddingInline: 8,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line)",
    borderRadius: 999,
  },
  hexDot: { width: 22, height: 22, borderRadius: 999, flexShrink: 0 },
  hexInput: {
    width: 76,
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 14,
    fontVariantNumeric: "tabular-nums",
    outline: "none",
  },
  pickCount: { flex: 1, minWidth: 0, fontSize: 12, color: "var(--k-muted)", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" },
  add: {
    height: 40,
    paddingInline: 18,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: "var(--k-text)",
    color: "var(--k-canvas)",
    font: "inherit",
    fontSize: 14,
    fontWeight: 500,
    cursor: { default: "pointer", ":disabled": "default" },
    opacity: { default: 1, ":disabled": 0.4 },
  },
  drop: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    gap: 6,
    paddingBlock: 56,
    paddingInline: 20,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "var(--k-line-strong)",
    borderRadius: 16,
  },
  dropOver: { backgroundColor: "var(--k-fill)", borderColor: "var(--k-text)" },
  dropIcon: { color: "var(--k-muted)", marginBottom: 8 },
  dropTitle: { margin: 0, fontSize: 16, fontWeight: 500, color: "var(--k-text)" },
  dropText: { margin: 0, fontSize: 14, color: "var(--k-muted)" },
  dropLink: {
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "var(--k-text)",
    font: "inherit",
    textDecoration: "underline",
    textUnderlineOffset: 3,
    cursor: "pointer",
  },
  dropNote: { margin: 0, marginTop: 6, fontSize: 12, color: "var(--k-faint)" },
  dropError: { margin: 0, marginTop: 6, fontSize: 13, color: "var(--k-text)" },
  art: { position: "relative", display: "block", width: 132, height: 96, marginBottom: 18 },
  artBack: {
    position: "absolute",
    right: 8,
    top: 2,
    width: 68,
    height: 68,
    borderRadius: 14,
    transform: "rotate(9deg)",
    backgroundImage: "linear-gradient(135deg, #ff8a3d 0%, #e5484d 55%, #ab4aba 100%)",
  },
  artFront: {
    position: "absolute",
    left: 6,
    bottom: 0,
    width: 84,
    height: 70,
    display: "flex",
    gap: 4,
    padding: 5,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    backgroundColor: "var(--k-canvas)",
    transform: "rotate(-7deg)",
  },
  artSide: { display: "flex", flexDirection: "column", gap: 4, width: 18, padding: 3, borderRadius: 6, backgroundColor: "var(--k-fill)" },
  artDot: { width: 7, height: 7, borderRadius: 999, backgroundColor: "#3e63dd", marginBottom: 2 },
  artLine: { height: 3, borderRadius: 2, backgroundColor: "var(--k-line-strong)" },
  artMain: { flex: 1, display: "flex", flexDirection: "column", gap: 5, minWidth: 0 },
  artHead: { height: 6, width: "60%", borderRadius: 3, backgroundColor: "var(--k-line-strong)" },
  artBars: { flex: 1, display: "flex", alignItems: "flex-end", gap: 3, paddingInline: 2 },
  artBar: { flex: 1, borderRadius: 2, backgroundColor: "var(--k-line-strong)" },
  artBarOn: { backgroundColor: "#3e63dd" },
  artBadge: {
    position: "absolute",
    right: 0,
    bottom: 4,
    display: "grid",
    placeItems: "center",
    width: 28,
    height: 28,
    borderRadius: 999,
    backgroundColor: "var(--k-text)",
    color: "var(--k-canvas)",
  },
})
