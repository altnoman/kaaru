import type { Metadata } from "next"
import * as stylex from "@stylexjs/stylex"

import { CatalogRail } from "@/components/catalog-rail"
import { PageHead } from "@/components/page-head"
import { RailLayout } from "@/components/rail-layout"
import { LookCard } from "@/components/look-card"
import { families, variants } from "@/lib/catalog"

export const metadata: Metadata = {
  title: "Looks",
  description: "Every Kaaru look: a family of components drawn in one style, so a page built from it agrees with itself.",
}

const PHONE = "@media (max-width: 639px)"
const TABLET = "@media (min-width: 640px) and (max-width: 1099px)"

export default function LooksPage() {
  return (
    <>
      <PageHead
        title="Looks"
        subtitle="A look is one style drawn across many parts. Choose the one that fits the brief, then build the whole page from it so every part agrees."
        side={
          <p {...stylex.props(styles.showing)}>
            <span>Showing</span>
            <span {...stylex.props(styles.showingValue)}>
              {families.length} looks, {variants.length} components
            </span>
          </p>
        }
      />
      <RailLayout rail={<CatalogRail />}>
        <ul {...stylex.props(styles.grid)}>
          {families.map((f) => (
            <li key={f.id} {...stylex.props(styles.cell)}>
              <LookCard family={f} />
            </li>
          ))}
        </ul>
      </RailLayout>
    </>
  )
}

const styles = stylex.create({
  showing: {
    margin: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: { default: "flex-end", [PHONE]: "flex-start" },
    fontSize: 12,
    lineHeight: "16px",
    color: "var(--k-faint)",
  },
  showingValue: { color: "var(--k-text)", fontVariantNumeric: "tabular-nums" },
  grid: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: "grid",
    gridTemplateColumns: {
      default: "repeat(3, minmax(0, 1fr))",
      [TABLET]: "repeat(2, minmax(0, 1fr))",
      [PHONE]: "minmax(0, 1fr)",
    },
    columnGap: 20,
    rowGap: 32,
  },
  cell: { display: "flex", minWidth: 0 },
})
