"use client"

import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import { createPortal } from "react-dom"
import * as stylex from "@stylexjs/stylex"
import type { StyleXStyles } from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Tick02Icon } from "@hugeicons/core-free-icons"

const REDUCED = "@media (prefers-reduced-motion: reduce)"

export type ListOption = { value: string; label: string; count?: number; disabled?: boolean }
export type ListGroup = { label?: string; options: ListOption[] }

// The panel keeps this far from the trigger and from the edges of the screen.
const GAP = 6
const EDGE = 12
// Page Up and Page Down move this many options.
const PAGE = 8
// Letters typed within this long build one search ("si" finds Sidebars, not Sparklines).
const TYPE_WINDOW = 500

type Place = { left: number; minWidth: number; maxHeight: number } & ({ top: number } | { bottom: number })

type Props = {
  /** What is being chosen, such as "Type". The trigger's accessible name and the list's. */
  label: string
  value: string
  onChange: (value: string) => void
  groups: ListGroup[]
  /** What the trigger shows; `selected` is the chosen option. */
  children: (state: { open: boolean; selected?: ListOption }) => ReactNode
  triggerStyle?: StyleXStyles
  /** A search field at the top of the open list, with this placeholder; for long lists. */
  search?: string
}

/**
 * A select that draws its own list instead of the browser's or the phone's. It follows the
 * select-only combobox pattern: focus stays on the trigger, arrows move through the options,
 * typing jumps to a match, Enter, Space or Tab chooses, Esc closes without a change. The list
 * opens in the top layer, so the pill row's sideways scroll or a sticky bar never clips it.
 */
export function Listbox({ label, value, onChange, groups: allGroups, children, triggerStyle, search }: Props) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const [place, setPlace] = useState<Place | null>(null)
  const [query, setQuery] = useState("")
  const field = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLDivElement>(null)
  const typed = useRef({ text: "", at: 0 })
  const id = useId()
  const listId = `${id}-list`
  const optionId = (i: number) => `${id}-o${i}`

  // With a search, only the options whose name holds what was typed; groups left empty drop out.
  const q = query.trim().toLowerCase()
  const groups = q
    ? allGroups.map((g) => ({ ...g, options: g.options.filter((o) => o.label.toLowerCase().includes(q)) })).filter((g) => g.options.length)
    : allGroups
  const flat = groups.flatMap((g) => g.options)
  const selectedIndex = flat.findIndex((o) => o.value === value)
  const selected = flat[selectedIndex]
  const usable = (i: number) => i >= 0 && i < flat.length && !flat[i].disabled
  const first = () => flat.findIndex((o) => !o.disabled)
  const last = () => {
    for (let i = flat.length - 1; i >= 0; i--) if (!flat[i].disabled) return i
    return -1
  }

  const show = (at: number) => {
    setActive(usable(at) ? at : usable(selectedIndex) ? selectedIndex : first())
    setOpen(true)
  }
  const close = () => {
    // Closing from the search field hands the focus back to the pill it opened from.
    if (field.current && document.activeElement === field.current) trigger.current?.focus({ preventScroll: true })
    setOpen(false)
    setPlace(null)
    setQuery("")
  }
  const choose = (i: number) => {
    if (usable(i) && flat[i].value !== value) onChange(flat[i].value)
    close()
  }

  /** The next usable option from `from`, `step` at a time, stopping at the ends. */
  const step = (from: number, by: number) => {
    let i = from
    let best = from
    for (let n = 0; n < Math.abs(by); n++) {
      do i += Math.sign(by)
      while (i >= 0 && i < flat.length && flat[i].disabled)
      if (i < 0 || i >= flat.length) break
      best = i
    }
    return usable(best) ? best : by > 0 ? first() : last()
  }

  /** Type-to-find: a run of letters searches as one word, the same letter again cycles. */
  const find = (char: string) => {
    const now = Date.now()
    const t = typed.current
    t.text = now - t.at > TYPE_WINDOW ? char : t.text + char
    t.at = now
    const q = t.text.toLowerCase()
    const repeat = q.length > 1 && q.split("").every((c) => c === q[0])
    const term = repeat ? q[0] : q
    // Open, it searches on from the highlight; closed, from the current value, as a native select does.
    const from = open && active >= 0 ? active : selectedIndex >= 0 ? selectedIndex : 0
    const start = from + (repeat || q.length === 1 ? 1 : 0)
    for (let n = 0; n < flat.length; n++) {
      const i = (start + n) % flat.length
      if (!flat[i].disabled && flat[i].label.toLowerCase().startsWith(term)) return i
    }
    return -1
  }

  const typing = () => typed.current.text !== "" && Date.now() - typed.current.at < TYPE_WINDOW

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const k = e.key
    const printable = k.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey
    if (!open) {
      if (k === "ArrowDown" || k === "ArrowUp" || k === "Enter" || k === " ") {
        e.preventDefault()
        show(selectedIndex)
      } else if (k === "Home" || k === "End") {
        e.preventDefault()
        show(k === "Home" ? first() : last())
      } else if (printable) {
        e.preventDefault()
        if (search) {
          setQuery(k)
          show(-1)
        } else show(find(k))
      }
      return
    }
    switch (k) {
      case "ArrowDown":
        e.preventDefault()
        setActive((a) => step(a, 1))
        return
      case "ArrowUp":
        e.preventDefault()
        if (e.altKey) choose(active)
        else setActive((a) => step(a, -1))
        return
      case "PageDown":
      case "PageUp":
        e.preventDefault()
        setActive((a) => step(a, k === "PageDown" ? PAGE : -PAGE))
        return
      case "Home":
      case "End":
        e.preventDefault()
        setActive(k === "Home" ? first() : last())
        return
      case "Escape":
        e.preventDefault()
        close()
        return
      case "Tab":
        // Tab keeps the highlighted option and moves on, as a native select does.
        choose(active)
        return
      case "Enter":
        e.preventDefault()
        choose(active)
        return
      case " ":
        e.preventDefault()
        if (typing()) {
          const i = find(" ")
          if (i >= 0) setActive(i)
        } else choose(active)
        return
      default:
        if (printable) {
          e.preventDefault()
          const i = find(k)
          if (i >= 0) setActive(i)
        }
    }
  }

  // Keys in the search field: arrows, Enter, Tab and Esc work the list; letters type.
  const onFieldKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const k = e.key
    if (k === "ArrowDown" || k === "ArrowUp" || k === "PageDown" || k === "PageUp") {
      e.preventDefault()
      const by = k === "ArrowDown" ? 1 : k === "ArrowUp" ? -1 : k === "PageDown" ? PAGE : -PAGE
      setActive((a) => step(a, by))
    } else if (k === "Enter") {
      e.preventDefault()
      choose(active)
    } else if (k === "Escape") {
      e.preventDefault()
      if (query) setQuery("")
      else close()
    } else if (k === "Tab") {
      choose(active)
    }
  }

  // Each new search starts at its first match.
  useEffect(() => {
    if (open && search) setActive(first())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query])

  // The field takes the focus once the list is placed, so typing searches straight away.
  useEffect(() => {
    if (open && search && place) field.current?.focus({ preventScroll: true })
  }, [open, search, place !== null])

  // Place the panel under the trigger, or above it when there's more room there, kept on screen.
  // It goes into the top layer first (where the browser supports it, above sticky bars and
  // sheets alike): a popover that isn't showing has no size to measure.
  useLayoutEffect(() => {
    if (!open) return
    const p = panel.current
    if (p && "showPopover" in p && !p.matches(":popover-open")) {
      try {
        p.showPopover()
      } catch {}
    }
    // The nearest box that clips the trigger sideways (the pill row scrolls on narrow screens), and
    // the sticky top bar the trigger can slide under.
    let clipper = trigger.current?.parentElement ?? null
    while (clipper && getComputedStyle(clipper).overflowX === "visible") clipper = clipper.parentElement
    const topBar = document.querySelector<HTMLElement>('[data-pinned="bar"]')
    const measure = (e?: Event) => {
      const t = trigger.current
      const p = panel.current
      if (!t || !p) return
      // The list scrolling itself moves nothing; reacting to it would pull the list back to the
      // highlighted option under the user's finger.
      if (e?.target instanceof Node && p.contains(e.target)) return
      const r = t.getBoundingClientRect()
      const vw = document.documentElement.clientWidth
      const clip = clipper?.getBoundingClientRect()
      const clipLeft = Math.max(0, clip?.left ?? 0)
      const clipRight = Math.min(vw, clip?.right ?? vw)
      const clipTop = topBar && !topBar.contains(t) ? Math.max(0, topBar.getBoundingClientRect().bottom) : 0
      // Scrolled off screen or under the top bar, out of its row, or hidden (the Tool picker hides
      // from 960px up): the list would hang from nothing.
      if (r.bottom <= clipTop || r.top > window.innerHeight || r.right <= clipLeft || r.left >= clipRight || (r.width === 0 && r.height === 0)) {
        close()
        return
      }
      const vh = window.innerHeight
      const room = { below: vh - r.bottom - GAP - EDGE, above: r.top - GAP - EDGE }
      const natural = (list.current?.scrollHeight ?? 0) + 14
      const up = room.below < Math.min(natural, 280) && room.above > room.below
      const width = Math.max(p.offsetWidth, r.width)
      const left = Math.max(EDGE, Math.min(r.left, vw - EDGE - width))
      const base = { left, minWidth: r.width, maxHeight: Math.max(160, up ? room.above : room.below) }
      const next: Place = up ? { ...base, bottom: vh - r.top + GAP } : { ...base, top: r.bottom + GAP }
      // The same object when nothing moved, so scrolling elsewhere doesn't re-render the list.
      setPlace((prev) => (prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next))
    }
    measure()
    const onResize = () => measure()
    window.addEventListener("resize", onResize)
    // Capture, so the pill row's own sideways scroll moves the panel too.
    window.addEventListener("scroll", measure, true)
    return () => {
      window.removeEventListener("resize", onResize)
      window.removeEventListener("scroll", measure, true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  // Keep the highlighted option in view while arrowing through a long list, and show the chosen
  // one when the list first opens. Not when the panel merely moves, or a wheel scroll would snap back.
  const placed = place !== null
  useLayoutEffect(() => {
    const l = list.current
    const o = active >= 0 ? document.getElementById(optionId(active)) : null
    if (!open || !l || !o) return
    const top = o.offsetTop
    const bottom = top + o.offsetHeight
    if (top < l.scrollTop + 6) l.scrollTop = top - 6
    else if (bottom > l.scrollTop + l.clientHeight - 6) l.scrollTop = bottom - l.clientHeight + 6
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, open, placed])

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const n = e.target as Node
      if (!trigger.current?.contains(n) && !panel.current?.contains(n)) close()
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open])

  let index = -1
  return (
    <>
      <button
        ref={trigger}
        type="button"
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
        onClick={() => {
          // Safari and Firefox on macOS don't focus a clicked button, and the keys are handled here.
          // Elsewhere the click already focused it, and this does nothing.
          trigger.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions)
          if (open) close()
          else show(selectedIndex)
        }}
        // A press never moves focus off a focused trigger: Safari and Firefox on macOS clear focus
        // on mousedown, which would close an open list just before the click toggled it open again.
        // Unfocused, the press focuses it the browser's own way, as a mouse focus with no ring.
        onMouseDown={(e) => {
          if (document.activeElement === trigger.current) e.preventDefault()
        }}
        onKeyDown={onKeyDown}
        onBlur={(e) => {
          if (!panel.current?.contains(e.relatedTarget as Node | null)) {
            setOpen(false)
            setPlace(null)
            setQuery("")
          }
        }}
        {...stylex.props(styles.trigger, triggerStyle)}
      >
        {children({ open, selected })}
      </button>

      {open
        ? inPlace(
            <div
              ref={panel}
              popover="manual"
              // Keep focus on the trigger, where the keyboard is, wherever the panel is pressed.
              onMouseDown={(e) => e.preventDefault()}
              {...stylex.props(
                styles.panel,
                place ? ("top" in place ? styles.below(place.top, place.left, place.minWidth) : styles.above(place.bottom, place.left, place.minWidth)) : styles.measuring,
              )}
            >
              {search ? (
                <input
                  ref={field}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={onFieldKey}
                  onBlur={(e) => {
                    const n = e.relatedTarget as Node | null
                    if (!panel.current?.contains(n) && n !== trigger.current) {
                      setOpen(false)
                      setPlace(null)
                      setQuery("")
                    }
                  }}
                  placeholder={search}
                  aria-label={search}
                  aria-controls={listId}
                  aria-activedescendant={active >= 0 ? optionId(active) : undefined}
                  autoComplete="off"
                  spellCheck={false}
                  {...stylex.props(styles.search)}
                />
              ) : null}
              <div
                ref={list}
                id={listId}
                role="listbox"
                aria-label={label}
                tabIndex={-1}
                {...stylex.props(styles.list, place && styles.listHeight(place.maxHeight - 14 - (search ? 42 : 0)))}
              >
                {q && flat.length === 0 ? <div {...stylex.props(styles.none)}>Nothing called “{query.trim()}”</div> : null}
                {groups.map((g, gi) => (
                  <div key={g.label ?? gi} role={g.label ? "group" : "presentation"} aria-labelledby={g.label ? `${id}-g${gi}` : undefined}>
                    {g.label ? (
                      <div id={`${id}-g${gi}`} {...stylex.props(styles.groupLabel)}>
                        {g.label}
                      </div>
                    ) : null}
                    {g.options.map((o) => {
                      index += 1
                      const i = index
                      const on = o.value === value
                      return (
                        <div
                          key={o.value}
                          id={optionId(i)}
                          role="option"
                          aria-selected={on}
                          aria-disabled={o.disabled || undefined}
                          onPointerMove={() => o.disabled || i === active || setActive(i)}
                          // A dimmed option ignores the tap and the list stays open, as in a native select.
                          onClick={() => usable(i) && choose(i)}
                          {...stylex.props(styles.option, i === active && styles.optionActive, on && styles.optionOn, o.disabled && styles.optionOff)}
                        >
                          <span {...stylex.props(styles.optionLabel)}>{o.label}</span>
                          {o.count !== undefined ? <span {...stylex.props(styles.count)}>{o.count}</span> : null}
                          <span aria-hidden {...stylex.props(styles.tick)}>
                            {on ? <HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={2} /> : null}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                ))}
              </div>
            </div>,
          )
        : null}
    </>
  )
}

/**
 * Where the open panel goes. Next to its trigger, so screen readers that move through the page in
 * order (VoiceOver and TalkBack swipes) reach the options right after the trigger; the top layer
 * already lifts it out of the pill row's sideways scroll. Browsers without the Popover API get it
 * at the end of the page instead, where nothing can clip it.
 */
function inPlace(panel: ReactNode) {
  return "popover" in HTMLElement.prototype ? panel : createPortal(panel, document.body)
}

const rise = stylex.keyframes({
  from: { opacity: 0, transform: "translateY(-4px)" },
  to: { opacity: 1, transform: "none" },
})

const styles = stylex.create({
  trigger: { userSelect: "none", WebkitTapHighlightColor: "transparent" },
  // Undo the browser's popover box; position comes from the trigger.
  panel: {
    position: "fixed",
    inset: "auto",
    margin: 0,
    zIndex: 70,
    width: "max-content",
    maxWidth: "min(340px, calc(100vw - 24px))",
    padding: 6,
    overflow: "visible",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 16,
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-text)",
    animationName: { default: rise, [REDUCED]: "none" },
    animationDuration: "140ms",
    animationTimingFunction: "cubic-bezier(0.32, 0.72, 0, 1)",
  },
  // First frame, before it is measured: laid out but not seen.
  measuring: { top: 0, left: 0, visibility: "hidden" },
  below: (top: number, left: number, minWidth: number) => ({ top, left, minWidth }),
  above: (bottom: number, left: number, minWidth: number) => ({ bottom, left, minWidth }),
  list: {
    position: "relative",
    overflowY: "auto",
    overscrollBehavior: "contain",
    scrollbarWidth: "thin",
    outline: "none",
  },
  listHeight: (maxHeight: number) => ({ maxHeight }),
  search: {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    height: 36,
    marginBottom: 6,
    paddingInline: 10,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: { default: "var(--k-line)", ":focus": "var(--k-line-strong)" },
    borderRadius: 10,
    backgroundColor: "var(--k-fill)",
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 14,
    outline: "none",
    "::placeholder": { color: "var(--k-faint)" },
  },
  none: { paddingBlock: 10, paddingInline: 10, fontSize: 13, color: "var(--k-muted)" },
  groupLabel: {
    paddingInline: 10,
    paddingTop: 12,
    paddingBottom: 4,
    fontSize: 11,
    fontWeight: 500,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    color: "var(--k-faint)",
  },
  option: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    minHeight: 34,
    paddingLeft: 10,
    paddingRight: 8,
    borderRadius: 10,
    fontSize: 14,
    cursor: "pointer",
    userSelect: "none",
  },
  optionActive: { backgroundColor: "var(--k-fill)" },
  optionOn: { fontWeight: 500 },
  optionOff: { cursor: "default", opacity: 0.4 },
  optionLabel: { flex: "1 1 auto", minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  count: { color: "var(--k-faint)", fontSize: 13, fontWeight: 400, fontVariantNumeric: "tabular-nums" },
  tick: { display: "inline-grid", placeItems: "center", width: 16, flexShrink: 0 },
})
