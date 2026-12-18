import type { Metadata, Viewport } from "next"
import { Geist_Mono, Inter } from "next/font/google"
import Script from "next/script"
import { ModelPrefetch } from "@/components/model-prefetch"
import { THEME_SCRIPT } from "@/lib/theme-script"

import "./globals.css"
import "./stylex.css"

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" })
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" })

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3272"

const description =
  "Components for AI agents. Every part comes in many looks that share one set of props, so an agent picks the look that fits and adds it with one command."

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Overview | Kaaru", template: "%s | Kaaru" },
  description,
  applicationName: "Kaaru",
  openGraph: { type: "website", siteName: "Kaaru", title: "Kaaru: components for AI agents", description },
  twitter: { card: "summary_large_image", title: "Kaaru: components for AI agents", description },
  authors: [{ name: "Rakibul Islam", url: "https://rakibulism.space" }],
  creator: "Rakibul Islam",
  publisher: "Rakibul Islam",
  // Sample phone numbers in previews stay drawn text, not iOS call links.
  formatDetection: { telephone: false, email: false, address: false },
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

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <body style={{ fontFamily: "var(--font-sans), ui-sans-serif, system-ui, sans-serif" }}>
        <Script id="kaaru-theme" strategy="beforeInteractive">
          {THEME_SCRIPT}
        </Script>
        {children}
        <ModelPrefetch />
      </body>
    </html>
  )
}
