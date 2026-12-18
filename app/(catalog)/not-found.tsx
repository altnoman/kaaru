import { NotFoundView } from "@/components/not-found-view"

// notFound() from a catalog page (a private or missing profile, an unknown look): the top bar
// stays from the catalog layout, and the page area shows the same 404 as everywhere else.
export default function NotFound() {
  return <NotFoundView />
}
