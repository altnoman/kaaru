import * as stylex from "@stylexjs/stylex"

import { CardLink } from "@/components/card-link"
import { ScaledPreview } from "@/components/scaled-preview"
import { examples, showcaseOf } from "@/lib/catalog"
import type { Family } from "@/lib/registry.generated"

/** One look as a card: a small mosaic of its parts, its name linking to the look's page, and its counts. */
export function LookCard({ family: f }: { family: Family }) {
  const picks = showcaseOf(f.id)
  return (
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
  )
}

const styles = stylex.create({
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
