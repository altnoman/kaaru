import type { NextConfig } from "next"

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
}

export default nextConfig
