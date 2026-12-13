import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons"

import { Browse } from "@/components/browse"
import { browseItems } from "@/components/browse-items"
import { CatalogRail } from "@/components/catalog-rail"
import { CopyButton } from "@/components/copy-button"
import { families, getFamily, variantsOfFamily } from "@/lib/catalog"

type Params = { params: Promise<{ family: string }> }

// Only the ids listed below exist; any other 404s at the router, with the static 404 page,
// instead of rendering the page shell and calling notFound() inside it.
export const dynamicParams = false

export function generateStaticParams() {
  return families.map((f) => ({ family: f.id }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const f = getFamily((await params).family)
  return f ? { title: `${f.title} look`, description: `${f.count} Kaaru components drawn in the ${f.title} look.` } : {}
}

export default async function LookPage({ params }: Params) {
  const family = getFamily((await params).family)
  if (!family) notFound()
  const list = variantsOfFamily(family.id)
  const addAll = `npx kaaru add ${list.map((v) => v.id).join(" ")}`
  const themes = family.themes.join(" and ")

  return (
    <Browse
      eyebrow={
        <Link href="/looks" {...stylex.props(styles.back)}>
          <HugeiconsIcon icon={ArrowLeft01Icon} size={16} strokeWidth={1.6} />
          All looks
        </Link>
      }
      title={family.title}
      subtitle={`${family.count} ${family.count === 1 ? "part" : "parts"} drawn in one look, ${themes}. Build a page from these and every part agrees; each one swaps for any other look of the same part.`}
      rail={<CatalogRail />}
      items={browseItems(list, "look")}
      facets={["type", "theme", "density"]}
      grouped
      actions={<CopyButton text={addAll} label={`Copy command for all ${family.count}`} />}
    />
  )
}

const styles = stylex.create({
  back: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    color: { default: "var(--k-muted)", ":hover": "var(--k-text)" },
    textDecoration: "none",
    // Room and round corners for the focus ring.
    borderRadius: 6,
    paddingInline: 4,
    marginInline: -4,
  },
})
