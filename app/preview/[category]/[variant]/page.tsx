import type { Metadata } from "next"
import { notFound } from "next/navigation"
import * as stylex from "@stylexjs/stylex"

import { examples, fullBleed, getVariant, variants } from "@/lib/catalog"

type Params = { params: Promise<{ category: string; variant: string }> }

export const metadata: Metadata = { title: "Preview", robots: { index: false } }

// Only the ids built below exist; anything else 404s at the router with the site's own page,
// instead of rendering an empty shell (and caching one per made-up address).
export const dynamicParams = false

export function generateStaticParams() {
  return variants.map((v) => ({ category: v.category, variant: v.slug }))
}

/** The bare component, rendered alone so the catalog can frame it at any width. */
export default async function Preview({ params }: Params) {
  const { category, variant } = await params
  const v = getVariant(`${category}/${variant}`)
  const Example = v ? examples[v.id] : undefined
  if (!v || !Example) notFound()
  const bleed = fullBleed.has(category)
  return (
    <div {...stylex.props(styles.root, bleed ? styles.bleed : styles.padded)}>
      <div {...stylex.props(bleed ? styles.fill : styles.fit)}>
        <Example />
      </div>
    </div>
  )
}

const styles = stylex.create({
  root: { minHeight: "100dvh", backgroundColor: "var(--k-sunken)" },
  padded: { padding: 24, display: "flex", alignItems: "flex-start", justifyContent: "center" },
  bleed: { height: "100dvh", display: "flex" },
  fit: { width: "100%", display: "flex", justifyContent: "center" },
  fill: { height: "100%", display: "flex" },
})
