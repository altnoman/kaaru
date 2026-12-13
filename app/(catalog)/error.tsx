"use client"

import { ErrorView } from "@/components/error-view"

// Inside the catalog layout, so the top bar stays and only the page area shows the error.
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorView error={error} retry={retry} />
}
