import type { Metadata } from "next"
import { notFound } from "next/navigation"
import * as stylex from "@stylexjs/stylex"

import { Browse } from "@/components/browse"
import { browseItems } from "@/components/browse-items"
import { CatalogRail } from "@/components/catalog-rail"
import { CodeBlock } from "@/components/code-block"
import { categories, getCategory, lower, variantsOf } from "@/lib/catalog"

type Params = { params: Promise<{ category: string }> }

// Every category is built ahead; an unknown one is a 404 at the routing level, which serves the
// static app/global-not-found page with full HTML instead of an empty error shell.
export const dynamicParams = false

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.id }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const c = getCategory((await params).category)
  return c ? { title: c.title, description: c.description } : {}
}

export default async function CategoryPage({ params }: Params) {
  const category = getCategory((await params).category)
  if (!category) notFound()
  const list = variantsOf(category.id)
  const looks = new Set(list.map((v) => v.family)).size

  return (
    <Browse
      title={category.title}
      subtitle={`${category.description} ${list.length} ${list.length === 1 ? "look takes" : "looks take"} the same props, so one swaps for another without touching the data.`}
      rail={<CatalogRail />}
      items={browseItems(list, "category")}
      facets={looks > 1 ? ["look", "theme", "density"] : ["theme", "density"]}
      after={
        <section aria-labelledby="props" {...stylex.props(styles.props)}>
          <div>
            <h2 id="props" {...stylex.props(styles.h2)}>
              Props
            </h2>
            <p {...stylex.props(styles.sub)}>Every one of these {lower(category.title)} takes exactly these.</p>
          </div>
          <CodeBlock code={category.props} label={`${category.title} props`} />
        </section>
      }
    />
  )
}

const styles = stylex.create({
  props: { display: "flex", flexDirection: "column", gap: 16, marginTop: 40, maxWidth: 880 },
  h2: { margin: 0, fontSize: 24, lineHeight: "32px", fontWeight: 500, letterSpacing: "-0.02em" },
  sub: { margin: 0, marginTop: 4, fontSize: 14, color: "var(--k-muted)" },
})
