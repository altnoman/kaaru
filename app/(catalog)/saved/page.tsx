import type { Metadata } from "next"

import { CatalogRail } from "@/components/catalog-rail"
import { PageHead } from "@/components/page-head"
import { RailLayout } from "@/components/rail-layout"
import { SavedView } from "@/components/saved-view"
import { captionOf, VariantTile } from "@/components/variant-tile"
import { variants } from "@/lib/catalog"

export const metadata: Metadata = {
  title: "Saved",
  description: "Your saved Kaaru components, grouped into a folder per project, each added with one command.",
}

export default function SavedPage() {
  return (
    <>
      <PageHead
        title="Saved"
        subtitle="What you've saved, kept in this browser. Group parts into a folder per project, then add a whole folder with one command."
      />
      <RailLayout rail={<CatalogRail />}>
        {/* Every tile is drawn here once; the page shows the saved ones. */}
        <SavedView tiles={variants.map((v) => ({ id: v.id, name: captionOf(v, "all").name, node: <VariantTile variant={v} /> }))} />
      </RailLayout>
    </>
  )
}
