"use client"

import { useEffect } from "react"

import { play, soundFor } from "@/lib/sound"

/** Plays each control's sound on click (mouse, touch or keyboard). One listener for the whole page. */
export function Sounds() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      // Synthetic clicks from scripts (e.detail 0 with no keyboard) still count: Enter and Space on
      // a button fire click with detail 0, which is the keyboard case we want.
      const t = e.target as Element | null
      if (!t || !(t instanceof Element)) return
      const k = soundFor(t)
      if (k) play(k)
    }
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [])
  return null
}
