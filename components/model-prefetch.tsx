"use client"

import { useEffect } from "react"
import { prefetchModel } from "@/lib/visual-search"

/**
 * Fetches the image-search model in the background on every visit, once the page has finished
 * loading and the browser has a free moment, so the first pasted image doesn't wait on it.
 */
export function ModelPrefetch() {
  useEffect(() => {
    let idle = 0
    const start = () => {
      const go = () => void prefetchModel().catch(() => {})
      idle = typeof window.requestIdleCallback === "function" ? window.requestIdleCallback(go, { timeout: 2000 }) : window.setTimeout(go, 500)
    }
    if (document.readyState === "complete") start()
    else window.addEventListener("load", start, { once: true })
    return () => {
      window.removeEventListener("load", start)
      if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(idle)
      window.clearTimeout(idle)
    }
  }, [])
  return null
}
