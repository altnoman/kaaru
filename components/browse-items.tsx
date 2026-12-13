import { getCategory, type Variant } from "@/lib/catalog"
import type { BrowseItem } from "./browse"
import { VariantTile, type TileContext } from "./variant-tile"

/** Server-rendered tiles plus the fields the client filters on. */
export function browseItems(list: Variant[], context: TileContext): BrowseItem[] {
  return list.map((v) => {
    const c = getCategory(v.category)
    return {
      id: v.id,
      family: v.family,
      familyTitle: v.familyTitle,
      category: v.category,
      categoryTitle: c?.title ?? v.category,
      group: c?.group ?? "Other",
      theme: v.tags.theme,
      density: v.tags.density,
      text: [
        v.id,
        v.title,
        v.description,
        v.familyTitle,
        c?.title,
        c?.group,
        v.tags.theme,
        v.tags.density,
        ...(v.tags.style ?? []),
        ...(v.fonts ?? []),
        ...v.useWhen,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase(),
      accents: v.accents,
      node: <VariantTile variant={v} context={context} />,
    }
  })
}
