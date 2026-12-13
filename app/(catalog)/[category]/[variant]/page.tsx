import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon } from "@hugeicons/core-free-icons"

import { CodeBlock } from "@/components/code-block"
import { CopyButton } from "@/components/copy-button"
import { SaveButton } from "@/components/save-button"
import { PageHead } from "@/components/page-head"
import { VariantTile, type TileContext } from "@/components/variant-tile"
import { WidthPreview } from "@/components/width-preview"
import {
  addCommand,
  agentBrief,
  examples,
  fullBleed,
  getCategory,
  getVariant,
  lower,
  variants,
  variantsOf,
  variantsOfFamily,
  type Variant,
} from "@/lib/catalog"

type Params = { params: Promise<{ category: string; variant: string }> }

const NARROW = "@media (max-width: 1099px)"
const PHONE = "@media (max-width: 639px)"
const TABLET = "@media (min-width: 640px) and (max-width: 1099px)"

// Only the ids listed below exist; any other 404s at the router, with the static 404 page,
// instead of rendering the page shell and calling notFound() inside it.
export const dynamicParams = false

export function generateStaticParams() {
  return variants.map((v) => ({ category: v.category, variant: v.slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { category, variant } = await params
  const v = getVariant(`${category}/${variant}`)
  const c = getCategory(category)
  return v && c ? { title: `${c.title}: ${v.title}`, description: v.description } : {}
}

function Shelf({ id, title, subtitle, list, context, href, hrefLabel }: {
  id: string
  title: string
  subtitle: string
  list: Variant[]
  context: TileContext
  href: string
  hrefLabel: string
}) {
  return (
    <section aria-labelledby={id} {...stylex.props(styles.shelf)}>
      <div {...stylex.props(styles.shelfHead)}>
        <div>
          <h2 id={id} {...stylex.props(styles.h2)}>
            {title}
          </h2>
          <p {...stylex.props(styles.sub)}>{subtitle}</p>
        </div>
        <Link href={href} {...stylex.props(styles.textLink)}>
          {hrefLabel}
        </Link>
      </div>
      <ul {...stylex.props(styles.grid)}>
        {list.map((v) => (
          <li key={v.id} {...stylex.props(styles.cell)}>
            <VariantTile variant={v} context={context} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export default async function VariantPage({ params }: Params) {
  const { category: categoryId, variant: slug } = await params
  const category = getCategory(categoryId)
  const variant = getVariant(`${categoryId}/${slug}`)
  if (!category || !variant) notFound()
  const sameLook = variantsOfFamily(variant.family).filter((v) => v.id !== variant.id)
  const otherLooks = variantsOf(category.id).filter((v) => v.id !== variant.id)
  const command = addCommand(variant.id)
  const Example = examples[variant.id]
  const SHELF = 6

  return (
    <>
      <PageHead
        eyebrow={
          <nav aria-label="Breadcrumb" {...stylex.props(styles.crumbs)}>
            <Link href={`/${category.id}`} {...stylex.props(styles.crumb)}>
              <HugeiconsIcon icon={ArrowLeft01Icon} size={16} strokeWidth={1.6} />
              {category.title}
            </Link>
            <span aria-hidden {...stylex.props(styles.crumbSep)}>
              /
            </span>
            <Link href={`/looks/${variant.family}`} {...stylex.props(styles.crumb)}>
              {variant.familyTitle} look
            </Link>
          </nav>
        }
        title={variant.title === variant.familyTitle ? `${variant.title} ${lower(category.title)}` : variant.title}
        subtitle={variant.description}
        side={
          <>
            <SaveButton id={variant.id} name={variant.title} variant="pill" />
            <CopyButton text={agentBrief(variant, category)} label="Copy for agent" variant="solid" />
          </>
        }
      />

      <div {...stylex.props(styles.layout)}>
        <WidthPreview src={`/preview/${variant.id}`} natural={variant.preview} fullBleed={fullBleed.has(category.id)}>
          {Example ? <Example /> : null}
        </WidthPreview>

        <aside {...stylex.props(styles.side)}>
          <section {...stylex.props(styles.block)}>
            <h2 {...stylex.props(styles.h3)}>Add it</h2>
            <p {...stylex.props(styles.sub)}>Copies the component and its props into components/kaaru.</p>
            <div {...stylex.props(styles.command)}>
              <code {...stylex.props(styles.code)}>{command}</code>
              <CopyButton text={command} label="Copy" />
            </div>
          </section>

          <section {...stylex.props(styles.block)}>
            <h2 {...stylex.props(styles.h3)}>Use it when</h2>
            <ul {...stylex.props(styles.bullets)}>
              {variant.useWhen.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </section>

          <section {...stylex.props(styles.block)}>
            <h2 {...stylex.props(styles.h3)}>Skip it when</h2>
            <ul {...stylex.props(styles.bullets)}>
              {variant.avoidWhen.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
          </section>

          <section {...stylex.props(styles.block)}>
            <h2 {...stylex.props(styles.h3)}>Details</h2>
            <dl {...stylex.props(styles.details)}>
              <dt {...stylex.props(styles.dt)}>Look</dt>
              <dd {...stylex.props(styles.dd)}>
                <Link href={`/looks/${variant.family}`} {...stylex.props(styles.inlineLink)}>
                  {variant.familyTitle}
                </Link>
              </dd>
              <dt {...stylex.props(styles.dt)}>Theme</dt>
              <dd {...stylex.props(styles.dd)}>{variant.tags.theme}</dd>
              <dt {...stylex.props(styles.dt)}>Density</dt>
              <dd {...stylex.props(styles.dd)}>{variant.tags.density}</dd>
              <dt {...stylex.props(styles.dt)}>Style</dt>
              <dd {...stylex.props(styles.dd)}>{variant.tags.style?.join(", ") || "None"}</dd>
              {variant.fonts?.length ? (
                <>
                  <dt {...stylex.props(styles.dt)}>Typeface</dt>
                  <dd {...stylex.props(styles.dd)}>{variant.fonts.join(", ")}</dd>
                </>
              ) : null}
              <dt {...stylex.props(styles.dt)}>Needs</dt>
              <dd {...stylex.props(styles.dd, styles.mono)}>{variant.dependencies.join(" ")}</dd>
            </dl>
          </section>
        </aside>
      </div>

      {sameLook.length ? (
        <Shelf
          id="same-look"
          title={`More in the ${variant.familyTitle} look`}
          subtitle={`Build the rest of the page from these and every part agrees.`}
          list={sameLook.slice(0, SHELF)}
          context="look"
          href={`/looks/${variant.family}`}
          hrefLabel={`All ${variant.familyTitle} parts (${sameLook.length + 1})`}
        />
      ) : null}

      {otherLooks.length ? (
        <Shelf
          id="other-looks"
          title="Same props, other looks"
          subtitle={`Drop any of these in place of this one; the data stays the same.`}
          list={otherLooks.slice(0, SHELF)}
          context="category"
          href={`/${category.id}`}
          hrefLabel={`All ${lower(category.title)} (${otherLooks.length + 1})`}
        />
      ) : null}

      <section aria-labelledby="props" {...stylex.props(styles.shelf, styles.props)}>
        <div>
          <h2 id="props" {...stylex.props(styles.h2)}>
            Props
          </h2>
          <p {...stylex.props(styles.sub)}>Shared by every one of the {lower(category.title)}.</p>
        </div>
        <CodeBlock code={category.props} label={`${category.title} props`} />
      </section>
    </>
  )
}

const styles = stylex.create({
  crumbs: { display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 },
  crumb: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    color: { default: "var(--k-muted)", ":hover": "var(--k-text)" },
    textDecoration: "none",
    // Room and round corners for the focus ring.
    borderRadius: 6,
    paddingInline: 4,
    marginInline: -4,
  },
  crumbSep: { color: "var(--k-faint)" },
  layout: {
    display: "grid",
    gridTemplateColumns: { default: "minmax(0, 1fr) 320px", [NARROW]: "minmax(0, 1fr)" },
    columnGap: 48,
    rowGap: 32,
    alignItems: "start",
  },
  side: { display: "flex", flexDirection: "column", gap: 28, paddingTop: { default: 48, [NARROW]: 0 } },
  block: { display: "flex", flexDirection: "column", gap: 8 },
  h2: { margin: 0, fontSize: 24, lineHeight: "32px", fontWeight: 500, letterSpacing: "-0.02em" },
  h3: { margin: 0, fontSize: 14, lineHeight: "20px", fontWeight: 500 },
  sub: { margin: 0, marginTop: 2, fontSize: 14, lineHeight: "20px", color: "var(--k-muted)" },
  command: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 4,
    padding: 4,
    paddingLeft: 16,
    borderRadius: 999,
    backgroundColor: "var(--k-fill)",
    minWidth: 0,
  },
  code: {
    fontFamily: "var(--font-mono), ui-monospace, monospace",
    fontSize: 12.5,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  bullets: {
    margin: 0,
    paddingLeft: 18,
    display: "flex",
    flexDirection: "column",
    gap: 4,
    fontSize: 14,
    lineHeight: "20px",
    color: "var(--k-muted)",
  },
  details: { margin: 0, display: "grid", gridTemplateColumns: "76px minmax(0, 1fr)", rowGap: 8, columnGap: 12, fontSize: 14, lineHeight: "20px" },
  dt: { color: "var(--k-faint)" },
  dd: { margin: 0, color: "var(--k-text)", overflowWrap: "anywhere" },
  inlineLink: {
    color: "var(--k-text)",
    textDecorationColor: "var(--k-line-strong)",
    textUnderlineOffset: 4,
    // Round corners for the focus ring.
    borderRadius: 4,
  },
  mono: { fontFamily: "var(--font-mono), ui-monospace, monospace", fontSize: 12.5 },
  shelf: { display: "flex", flexDirection: "column", gap: 20, marginTop: { default: 72, [PHONE]: 56 } },
  shelfHead: { display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 12 },
  textLink: {
    fontSize: 14,
    fontWeight: 500,
    color: "var(--k-text)",
    textDecoration: "underline",
    textDecorationColor: "var(--k-line-strong)",
    textUnderlineOffset: 4,
    // Room and round corners for the focus ring.
    borderRadius: 6,
    paddingInline: 4,
    marginInline: -4,
  },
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
  props: { maxWidth: 880 },
})
