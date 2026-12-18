"use client"

import { useLayoutEffect, useSyncExternalStore } from "react"

import { THEME_SCRIPT } from "@/lib/theme-script"

const noop = () => () => {}

/**
 * Applies the saved theme before first paint, from the root layout.
 *
 * Normally it is a script in the server HTML, which runs before anything paints. But a page that
 * calls notFound() is drawn entirely in the browser (Next sends an empty error shell), so that
 * script never arrives, and React warns about any script it creates there. So the script exists
 * only in server HTML (and its hydration), and a page drawn in the browser runs the same code
 * from a layout effect, still before paint. The script itself runs once either way.
 */
export function ThemeScript() {
  const fromServer = useSyncExternalStore(noop, () => false, () => true)
  useLayoutEffect(() => {
    if (!(window as { __kaaruTheme?: number }).__kaaruTheme) new Function(THEME_SCRIPT)()
  }, [])
  return fromServer ? <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /> : null
}
