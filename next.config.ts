import type { NextConfig } from "next"

// One tab icon per environment, so localhost and preview tabs never pass for the live site.
// VERCEL_ENV is set on every Vercel build; off Vercel only `next dev` counts as development,
// so anything ambiguous gets the production icon.
const env = process.env.VERCEL_ENV ?? (process.env.NODE_ENV === "development" ? "development" : "production")

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  poweredByHeader: false,
  // Pin the workspace root so Turbopack doesn't walk up into sibling projects.
  turbopack: { root: __dirname },
  // app/global-not-found.tsx: unmatched addresses get one static page with its own document, so
  // the 404 view doesn't ride along in every route's payload (preview iframes included).
  experimental: { globalNotFound: true },
  // Agents guess "/r/sidebar/graphite" for the file at "/r/sidebar/graphite.json". The pattern
  // has no dot in the last part, so the .json files themselves never match.
  async redirects() {
    return [{ source: "/r/:category([^./]+)/:variant([^./]+)", destination: "/r/:category/:variant.json", permanent: false }]
  },
  // Cross-origin isolation, so image search's models run on every core (shared memory between
  // threads needs it): about 5x faster text reading. "credentialless" still lets the page load
  // images and fonts from other sites without asking them for permission headers.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Cross-Origin-Embedder-Policy", value: "credentialless" },
        ],
      },
      // The service worker must never be cached, so a new one reaches browsers on the next visit.
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }] },
    ]
  },
  // The tab shows app/icon.svg. Outside production it is swapped for public/icon.<env>.svg.
  // It must be beforeFiles: afterFiles rewrites run after files are served and never fire here.
  async rewrites() {
    if (env === "production") return []
    return {
      beforeFiles: [{ source: "/icon.svg", destination: `/icon.${env}.svg` }],
      afterFiles: [],
      fallback: [],
    }
  },
}

export default nextConfig
