import { categories, families, variants } from "@/lib/catalog"
import { Rail } from "./rail"

/** The rail with the catalog's own data, for server pages to pass into a layout. */
export function CatalogRail() {
  return (
    <Rail
      total={variants.length}
      categories={categories.map((c) => ({ id: c.id, title: c.title, group: c.group, count: c.variants.length }))}
      families={families.map((f) => ({ id: f.id, title: f.title, count: f.count }))}
    />
  )
}
