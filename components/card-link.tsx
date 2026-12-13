"use client"

import Link from "next/link"
import type { ComponentProps } from "react"

/**
 * The link on a catalog card. Its box is only the title line, while its focus ring (an ::after)
 * covers the whole card, so on keyboard focus the browser would scroll just the title into view
 * and leave the preview under the pinned bar. This scrolls the card instead; the article carries
 * the scroll margins from globals.css. A client component so the server-rendered cards can use it.
 */
export function CardLink(props: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      onFocus={(e) => {
        props.onFocus?.(e)
        if (e.currentTarget.matches(":focus-visible")) e.currentTarget.closest("article")?.scrollIntoView({ block: "nearest" })
      }}
    />
  )
}
