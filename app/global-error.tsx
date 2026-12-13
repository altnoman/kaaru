"use client"

import { useLayoutEffect } from "react"

import { ErrorView } from "@/components/error-view"
import { THEME_SCRIPT } from "@/lib/theme-script"

import "./globals.css"
import "./stylex.css"

// The root layout itself failed, so this draws its own document: no top bar, the saved theme
// applied by hand, and the same page as any other error.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  // The inline script covers the server-rendered 500 page; this covers a client-side failure.
  // Both run before paint, so a saved theme that differs from the system one doesn't flash.
  useLayoutEffect(() => {
    try {
      const t = localStorage.getItem("kaaru-theme")
      if (t === "light" || t === "dark") document.documentElement.dataset.theme = t
    } catch {}
  }, [])

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body style={{ fontFamily: "ui-sans-serif, system-ui, sans-serif", padding: "56px 20px 96px" }}>
        <ErrorView error={error} retry={retry} />
      </body>
    </html>
  )
}
