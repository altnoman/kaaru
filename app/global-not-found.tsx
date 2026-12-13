import type { Metadata, Viewport } from "next"
import { Geist_Mono, Inter } from "next/font/google"

import { CatalogShell } from "@/components/catalog-shell"
import { NotFoundView } from "@/components/not-found-view"
import { THEME_SCRIPT } from "@/lib/theme-script"

import "./globals.css"
import "./stylex.css"

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" })

// The title comes from NotFoundView's own <title>, which also covers a client-side 404.
export const metadata: Metadata = {
  description: "This address doesn't exist in the Kaaru catalog.",
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
}

/**
 * Every address no route matches, and every unknown category, component or look (those routes
 * set dynamicParams = false). Built once as static HTML: it draws its own document, outside the
 * root layout, so the 404 view never rides along in other pages' payloads.
 */
export default function GlobalNotFound() {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body style={{ fontFamily: "var(--font-sans), ui-sans-serif, system-ui, sans-serif" }}>
        <CatalogShell section={null}>
          <NotFoundView />
        </CatalogShell>
      </body>
    </html>
  )
}
