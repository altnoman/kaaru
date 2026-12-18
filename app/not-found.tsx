import { CatalogShell } from "@/components/catalog-shell"
import { NotFoundView } from "@/components/not-found-view"

/**
 * notFound() from a route outside the catalog layout (the bare preview pages, and any route added
 * later). Unmatched addresses get global-not-found; this covers routes that matched but found
 * nothing, so no 404 ever falls back to the framework's page.
 */
export default function NotFound() {
  return (
    <CatalogShell section={null}>
      <NotFoundView />
    </CatalogShell>
  )
}
