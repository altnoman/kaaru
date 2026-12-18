import { Browse } from "@/components/browse"
import { browseItems } from "@/components/browse-items"
import { CatalogRail } from "@/components/catalog-rail"
import { LookCard } from "@/components/look-card"
import { families, variants } from "@/lib/catalog"

export default function Home() {
  return (
    <Browse
      hero
      title="Find the look for your next screen"
      subtitle={`${variants.length} components in ${families.length} looks, all sharing one set of props per part. Search by words or by color, save what fits, add it in one command.`}
      rail={<CatalogRail />}
      items={browseItems(variants, "all")}
      facets={["look", "type", "theme", "density"]}
      looks={families.map((f) => ({ id: f.id, text: `${f.id} ${f.title}`.toLowerCase(), node: <LookCard family={f} /> }))}
    />
  )
}
