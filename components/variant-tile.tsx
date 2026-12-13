import * as stylex from "@stylexjs/stylex"

import { examples, getCategory, lower, type Variant } from "@/lib/catalog"
import { CardLink } from "./card-link"
import { SaveButton } from "./save-button"
import { ScaledPreview } from "./scaled-preview"

/**
 * What the caption leads with depends on where the card sits: on a mixed grid the look and
 * the part, on a category page the look, on a look page the part.
 */
export type TileContext = "all" | "category" | "look"

type Props = { variant: Variant; context?: TileContext; aspect?: number }

export function captionOf(v: Variant, context: TileContext) {
  const category = getCategory(v.category)?.title ?? v.category
  const named = v.title !== v.familyTitle
  const tags = `${v.tags.theme}, ${v.tags.density}`
  if (context === "look") return { name: category, meta: named ? v.title : tags }
  if (context === "category") return { name: v.title, meta: named ? `${v.familyTitle} look, ${tags}` : tags }
  return named
    ? { name: v.title, meta: `${category} · ${v.familyTitle} look` }
    : { name: `${v.familyTitle} ${lower(category)}`, meta: tags }
}

export function VariantTile({ variant, context = "all", aspect = 0.68 }: Props) {
  const Example = examples[variant.id]
  const { name, meta } = captionOf(variant, context)
  return (
    <article {...stylex.props(styles.tile, stylex.defaultMarker())}>
      <div inert {...stylex.props(styles.stage)}>
        {Example ? (
          <ScaledPreview width={variant.preview.width} height={variant.preview.height} aspect={aspect} padding={20}>
            <Example />
          </ScaledPreview>
        ) : null}
      </div>
      <SaveButton id={variant.id} name={name} />
      <div {...stylex.props(styles.caption)}>
        <h3 {...stylex.props(styles.name)}>
          <CardLink href={`/${variant.id}`} draggable={false} {...stylex.props(styles.link)}>
            {name}
          </CardLink>
        </h3>
        <p {...stylex.props(styles.meta)}>{meta}</p>
      </div>
    </article>
  )
}

const styles = stylex.create({
  tile: {
    position: "relative",
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: 12,
    minWidth: 0,
    color: "var(--k-text)",
  },
  stage: {
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: { default: "var(--k-fill)", [stylex.when.ancestor(":hover")]: "var(--k-fill-hover)" },
    pointerEvents: "none",
    transitionProperty: "background-color",
    transitionDuration: "140ms",
  },
  caption: { display: "flex", flexDirection: "column", gap: 2, paddingInline: 4, minWidth: 0 },
  name: {
    margin: 0,
    fontSize: 14,
    fontWeight: 500,
    lineHeight: "20px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  // The link's hit area covers the whole tile, so the tile never nests links.
  link: {
    color: "inherit",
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
