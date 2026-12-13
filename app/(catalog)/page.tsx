import { Browse } from "@/components/browse"
import { browseItems } from "@/components/browse-items"
import { CatalogRail } from "@/components/catalog-rail"
import { families, variants } from "@/lib/catalog"

export default function Home() {
  return (
    <Browse
      title="Pick a look, then the parts"
      subtitle={`${variants.length} components in ${families.length} looks. Every look draws the same parts with the same props, so an agent can swap one look for another without touching the data.`}
      rail={<CatalogRail />}
      items={browseItems(variants, "all")}
      facets={["look", "type", "theme", "density"]}
    />
  )
}
