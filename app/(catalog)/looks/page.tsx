import type { Metadata } from "next"
import * as stylex from "@stylexjs/stylex"

import { CardLink } from "@/components/card-link"
import { CatalogRail } from "@/components/catalog-rail"
import { PageHead } from "@/components/page-head"
import { RailLayout } from "@/components/rail-layout"
import { ScaledPreview } from "@/components/scaled-preview"
import { examples, families, showcaseOf, variants } from "@/lib/catalog"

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
          {families.map((f) => {
            const picks = showcaseOf(f.id)
            return (
              <li key={f.id} {...stylex.props(styles.cell)}>
                <article {...stylex.props(styles.card, stylex.defaultMarker())}>
                  <div inert {...stylex.props(styles.mosaic, picks.length < 2 && styles.mosaicOne)}>
                    {picks.map((v) => {
                      const Example = examples[v.id]
                      return (
                        <div key={v.id} {...stylex.props(styles.mini)}>
                          {Example ? (
                            <ScaledPreview width={v.preview.width} height={v.preview.height} aspect={0.66} padding={8}>
                              <Example />
                            </ScaledPreview>
                          ) : null}
                        </div>
                      )
                    })}
                  </div>
                  <div {...stylex.props(styles.caption)}>
                    <h2 {...stylex.props(styles.name)}>
                      <CardLink href={`/looks/${f.id}`} draggable={false} {...stylex.props(styles.link)}>
                        {f.title}
                      </CardLink>
                    </h2>
                    <p {...stylex.props(styles.meta)}>
                      {f.count} {f.count === 1 ? "component" : "components"} · {f.themes.join(" and ")} · {f.densities.join(", ")}
                    </p>
                  </div>
                </article>
              </li>
            )
          })}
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
  card: { position: "relative", flex: 1, display: "flex", flexDirection: "column", gap: 12, minWidth: 0 },
  mosaic: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 6,
    padding: 6,
    borderRadius: 20,
    backgroundColor: { default: "var(--k-fill)", [stylex.when.ancestor(":hover")]: "var(--k-fill-hover)" },
    pointerEvents: "none",
    transitionProperty: "background-color",
    transitionDuration: "140ms",
  },
  mosaicOne: { gridTemplateColumns: "minmax(0, 1fr)" },
  mini: { borderRadius: 14, overflow: "hidden", backgroundColor: "var(--k-canvas)" },
  caption: { display: "flex", flexDirection: "column", gap: 2, paddingInline: 4, minWidth: 0 },
  name: { margin: 0, fontSize: 14, lineHeight: "20px", fontWeight: 500 },
  link: {
    color: "var(--k-text)",
    textDecoration: "none",
    outline: "none",
    "::after": { content: '""', position: "absolute", inset: 0, borderRadius: 20 },
    ":focus-visible::after": { outline: "2px solid var(--k-focus)", outlineOffset: 4 },
  },
  meta: {
    margin: 0,
    fontSize: 13,
    lineHeight: "18px",
    color: "var(--k-muted)",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
})
