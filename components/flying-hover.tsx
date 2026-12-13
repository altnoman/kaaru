"use client"

import { useEffect } from "react"
import * as stylex from "@stylexjs/stylex"

/**
 * Flying hover. Mark a row of controls with `data-hover-group` and each control in it with
 * `data-hover-item`: one soft highlight per group flies from control to control as the pointer
 * moves along the row, instead of a fill blinking on and off under each one. The controls keep
 * their own selected fill but drop their hover fill, since the highlight is the hover.
 * A group can set `data-hover-outset` (px the highlight reaches past each control) and
 * `data-hover-radius` (its corner radius, when the controls have none of their own).
 *
 * Mouse, trackpad and pen only; touch has no hover. With reduced motion the highlight jumps
 * instead of flying; it still fades in and out.
 */

/**
 * Spring for the flight between controls: quick, settling with a hint of overshoot. Exported so
 * the error pages' piece (error-art.tsx) moves on the same physics.
 */
export const STIFFNESS = 560
export const DAMPING = 40
/** Grace period for crossing out of a group before the highlight fades out. */
const LINGER = 90
/** The fade-out's length: a control reached within it gets a flight, not a fresh fade-in. */
const FADE = 160

type Spring = { v: number; u: number; to: number }
const spring = (v: number): Spring => ({ v, u: 0, to: v })

type Group = {
  el: HTMLElement
  glide: HTMLElement
  outset: number
  item: HTMLElement | null
  x: Spring
  y: Spring
  w: Spring
  h: Spring
  shown: boolean
  hiddenAt: number
  timer: number
}

function step(s: Spring, dt: number) {
  const a = STIFFNESS * (s.to - s.v) - DAMPING * s.u
  s.u += a * dt
  s.v += s.u * dt
  if (Math.abs(s.to - s.v) < 0.05 && Math.abs(s.u) < 0.05) {
    s.v = s.to
    s.u = 0
    return false
  }
  return true
}

/** A control with no box (display: none at this width, or inside something hidden). */
const hidden = (el: HTMLElement) => !el.isConnected || el.getClientRects().length === 0

/** Only one controller runs, wherever it is mounted from. */
let running = false

export function FlyingHover() {
  useEffect(() => {
    if (running) return
    running = true
    const still = window.matchMedia("(prefers-reduced-motion: reduce)")
    const groups = new Map<HTMLElement, Group>()
    const glideClass = stylex.props(styles.glide).className ?? ""
    const glideOnClass = stylex.props(styles.glide, styles.on).className ?? ""
    let pointer: { x: number; y: number } | null = null
    let frame = 0
    let last = 0
    /** Set by a scroll: content may have moved under a still pointer, so look again. */
    let recheck = false

    const groupOf = (el: HTMLElement): Group => {
      let g = groups.get(el)
      if (g) return g
      const glide = document.createElement("span")
      glide.className = glideClass
      glide.setAttribute("aria-hidden", "true")
      el.append(glide)
      // The highlight sits under the controls but over the row's own background.
      if (getComputedStyle(el).position === "static") el.style.position = "relative"
      el.style.isolation = "isolate"
      g = {
        el,
        glide,
        outset: Number(el.dataset.hoverOutset) || 0,
        item: null,
        x: spring(0),
        y: spring(0),
        w: spring(0),
        h: spring(0),
        shown: false,
        hiddenAt: -Infinity,
        timer: 0,
      }
      groups.set(el, g)
      return g
    }

    /** Where the highlight should sit for the group's current control, in the group's own box. */
    const aim = (g: Group) => {
      const item = g.item
      if (!item) return
      const box = g.el.getBoundingClientRect()
      const r = item.getBoundingClientRect()
      g.x.to = r.left - box.left - g.el.clientLeft + g.el.scrollLeft - g.outset
      g.y.to = r.top - box.top - g.el.clientTop + g.el.scrollTop - g.outset
      g.w.to = r.width + g.outset * 2
      g.h.to = r.height + g.outset * 2
    }

    // Position goes in `translate`, which applies outside the fade's `scale`, so the highlight
    // grows from its own center rather than sliding in from the group's corner.
    const paint = (g: Group) => {
      g.glide.style.translate = `${g.x.v}px ${g.y.v}px`
      g.glide.style.width = `${g.w.v}px`
      g.glide.style.height = `${g.h.v}px`
    }

    const tick = (now: number) => {
      const dt = last ? Math.min(0.032, (now - last) / 1000) : 1 / 60
      last = now
      if (recheck) {
        recheck = false
        if (pointer) route(document.elementFromPoint(pointer.x, pointer.y))
      }
      let moving = false
      for (const g of groups.values()) {
        if (!g.el.isConnected) {
          window.clearTimeout(g.timer)
          groups.delete(g.el)
          continue
        }
        if (g.item && hidden(g.item)) leave(g, true)
        if (g.item) aim(g)
        for (const s of [g.x, g.y, g.w, g.h]) {
          if (still.matches) {
            s.v = s.to
            s.u = 0
          } else if (step(s, dt)) moving = true
        }
        paint(g)
      }
      // One loop at a time: a kick() made while this frame runs finds `frame` still set.
      frame = moving ? requestAnimationFrame(tick) : 0
      if (!moving) last = 0
    }
    const kick = () => {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    const enter = (g: Group, item: HTMLElement) => {
      window.clearTimeout(g.timer)
      g.timer = 0
      if (g.item === item) return kick()
      g.item = item
      const radius = g.el.dataset.hoverRadius
      g.glide.style.borderRadius = radius ? `${radius}px` : getComputedStyle(item).borderRadius
      if (!g.shown) {
        g.shown = true
        g.glide.className = glideOnClass
        // Fresh arrival: appear on the control. Back within the fade-out: fly from where it was.
        if (performance.now() - g.hiddenAt > FADE) {
          aim(g)
          for (const s of [g.x, g.y, g.w, g.h]) {
            s.v = s.to
            s.u = 0
          }
          paint(g)
        }
      }
      kick()
    }

    const leave = (g: Group, now = false) => {
      const go = () => {
        // A hard leave can come while a soft one is still waiting; that one must not fire later.
        window.clearTimeout(g.timer)
        g.timer = 0
        g.item = null
        if (g.shown) g.hiddenAt = performance.now()
        g.shown = false
        g.glide.className = glideClass
      }
      if (now) return go()
      if (!g.timer) g.timer = window.setTimeout(go, LINGER)
    }

    /**
     * Still among the group's controls: on a heading or in the gap between two of them. The
     * highlight waits there instead of fading out and back. The span runs from the first control
     * to the last, not across the whole container, which may stretch far past them (the top bar's
     * right cluster fills its grid column). A dialog or menu opened from inside the group is not
     * the row, even though it sits in the group's DOM.
     */
    const within = (g: Group, target: Element | null) => {
      if (!pointer || !target || !g.el.contains(target)) return false
      const layer = target.closest("dialog, [popover], [role=dialog], [role=menu]")
      if (layer && !layer.contains(g.el)) return false
      let left = Infinity
      let top = Infinity
      let right = -Infinity
      let bottom = -Infinity
      for (const item of g.el.querySelectorAll<HTMLElement>("[data-hover-item]")) {
        if (item.closest("[data-hover-group]") !== g.el) continue
        for (const r of item.getClientRects()) {
          left = Math.min(left, r.left - g.outset)
          top = Math.min(top, r.top - g.outset)
          right = Math.max(right, r.right + g.outset)
          bottom = Math.max(bottom, r.bottom + g.outset)
        }
      }
      return pointer.x >= left && pointer.x <= right && pointer.y >= top && pointer.y <= bottom
    }

    /** Point the highlights at whatever control is under the pointer now. */
    function route(target: Element | null) {
      const item = target?.closest<HTMLElement>("[data-hover-item]") ?? null
      const host = item?.closest<HTMLElement>("[data-hover-group]") ?? null
      for (const g of groups.values()) if (g.el !== host && g.item && !within(g, target)) leave(g)
      if (item && host && !hidden(item) && !item.matches(":disabled, [aria-disabled=true]")) enter(groupOf(host), item)
    }

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "touch") return
      pointer = { x: e.clientX, y: e.clientY }
      route(e.target instanceof Element ? e.target : null)
    }
    const onLeaveAll = () => {
      pointer = null
      for (const g of groups.values()) leave(g, true)
    }
    const onScroll = () => {
      if (!pointer) return
      recheck = true
      kick()
    }

    window.addEventListener("pointermove", onPointer, { passive: true })
    // Fires when a different element comes under the pointer without it moving, such as a
    // dialog opening, in browsers that send it. A scroll or resize is re-checked below either way.
    window.addEventListener("pointerover", onPointer, { passive: true })
    // A resize, zoom or breakpoint can move every control under a still pointer.
    window.addEventListener("resize", onScroll)
    document.documentElement.addEventListener("pointerleave", onLeaveAll)
    window.addEventListener("blur", onLeaveAll)
    window.addEventListener("scroll", onScroll, { passive: true, capture: true })
    return () => {
      running = false
      window.removeEventListener("pointermove", onPointer)
      window.removeEventListener("pointerover", onPointer)
      document.documentElement.removeEventListener("pointerleave", onLeaveAll)
      window.removeEventListener("blur", onLeaveAll)
      window.removeEventListener("scroll", onScroll, { capture: true })
      window.removeEventListener("resize", onScroll)
      cancelAnimationFrame(frame)
      frame = 0
      for (const g of groups.values()) {
        window.clearTimeout(g.timer)
        g.glide.remove()
      }
      groups.clear()
    }
  }, [])

  return null
}

const REDUCE = "@media (prefers-reduced-motion: reduce)"

const styles = stylex.create({
  glide: {
    position: "absolute",
    top: 0,
    left: 0,
    zIndex: -1,
    width: 0,
    height: 0,
    backgroundColor: "var(--k-fill)",
    pointerEvents: "none",
    opacity: 0,
    scale: { default: 0.92, [REDUCE]: 1 },
    transitionProperty: "opacity, scale",
    transitionDuration: `${FADE}ms`,
    transitionTimingFunction: "cubic-bezier(0.2, 0.9, 0.3, 1)",
    willChange: "translate",
  },
  on: { opacity: 1, scale: 1 },
})
