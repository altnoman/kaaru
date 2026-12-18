"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Bookmark01Icon, Cancel01Icon, Copy01Icon, Tick02Icon } from "@hugeicons/core-free-icons"

import { collectionCommand, useCollection } from "@/lib/collection"
import { CopyButton } from "./copy-button"
import { Sheet } from "./sheet"
import { toast } from "./toast"

const PHONE = "@media (max-width: 639px)"

// Thumbnails frame each variant's own preview at its listed size (plus the preview page's 24px
// padding), then scale it down to fit the box.
const THUMB_W = 104
const THUMB_H = 65
const PAD = 24
const PREVIEWS_KEY = "kaaru-collection-previews"
const WRAP_KEY = "kaaru-collection-wrap"

/** An on/off choice kept in this browser. On unless the visitor turned it off. */
function usePref(key: string) {
  const [on, setOn] = useState(true)
  useEffect(() => {
    try {
      if (localStorage.getItem(key) === "off") setOn(false)
    } catch {}
  }, [key])
  const set = (next: boolean) => {
    setOn(next)
    try {
      localStorage.setItem(key, next ? "on" : "off")
    } catch {}
  }
  return [on, set] as const
}

/** A small labeled switch. */
function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (next: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} {...stylex.props(styles.switchRow)}>
      {label}
      <span aria-hidden {...stylex.props(styles.track, on && styles.trackOn)}>
        <span {...stylex.props(styles.knob, on && styles.knobOn)} />
      </span>
    </button>
  )
}

/** Copies one item's add command; the icon turns into a tick for a moment. */
function CopyOne({ id }: { id: string }) {
  const [done, setDone] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(collectionCommand([id]))
      setDone(true)
      toast(`Copied the command for ${id}`)
      setTimeout(() => setDone(false), 1600)
    } catch {
      toast("Couldn't copy. Select the text instead.", "error")
    }
  }
  return (
    <button type="button" onClick={copy} aria-label={done ? `Copied the command for ${id}` : `Copy the add command for ${id}`} data-tip={done ? "Copied" : "Copy add command"} {...stylex.props(styles.iconButton, done && styles.iconDone)}>
      <HugeiconsIcon icon={done ? Tick02Icon : Copy01Icon} size={15} strokeWidth={1.6} />
    </button>
  )
}

type Sizes = Record<string, { width: number; height: number; bleed: boolean }>
let sizesPromise: Promise<Sizes> | null = null

/** Preview sizes for every variant, read once from registry.json the first time a thumbnail shows. */
function loadSizes(): Promise<Sizes> {
  sizesPromise ??= fetch("/registry.json")
    .then((r) => r.json())
    .then((d: { categories: { id: string; variants: { id: string; preview: { width: number; height: number } }[] }[] }) => {
      const out: Sizes = {}
      // Sidebars render edge to edge on the preview page, everything else sits in its padding.
      for (const c of d.categories) for (const v of c.variants) out[v.id] = { ...v.preview, bleed: c.id === "sidebar" }
      return out
    })
    .catch(() => {
      sizesPromise = null
      return {}
    })
  return sizesPromise
}

function useSizes(enabled: boolean) {
  const [sizes, setSizes] = useState<Sizes | null>(null)
  useEffect(() => {
    if (!enabled || sizes) return
    let live = true
    loadSizes().then((s) => live && setSizes(s))
    return () => {
      live = false
    }
  }, [enabled, sizes])
  return sizes
}

function Thumb({ id, size }: { id: string; size?: { width: number; height: number; bleed: boolean } }) {
  if (!size) return <span aria-hidden {...stylex.props(styles.thumb)} />
  const w = size.width + (size.bleed ? 0 : PAD * 2)
  const h = size.height + (size.bleed ? 0 : PAD * 2)
  const scale = Math.min(THUMB_W / w, THUMB_H / h)
  return (
    <span aria-hidden {...stylex.props(styles.thumb)}>
      <iframe
        src={`/preview/${id}`}
        title=""
        tabIndex={-1}
        loading="lazy"
        width={w}
        height={h}
        {...stylex.props(styles.frame, styles.place((THUMB_W - w * scale) / 2, (THUMB_H - h * scale) / 2, scale))}
      />
    </span>
  )
}

/** The top bar's "Saved" button and the sheet with the saved parts and one add command. */
export function Collection() {
  const { ids, remove, clear } = useCollection()
  const [open, setOpen] = useState(false)
  const [previews, setPreviews] = usePref(PREVIEWS_KEY)
  const [wrap, setWrap] = usePref(WRAP_KEY)
  const sizes = useSizes(open && previews && ids.length > 0)
  const pathname = usePathname()
  useEffect(() => setOpen(false), [pathname])

  const command = collectionCommand(ids)

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={`Your collection, ${ids.length} saved`}
        data-hover-item=""
        {...stylex.props(styles.button)}
      >
        <HugeiconsIcon icon={Bookmark01Icon} size={17} strokeWidth={1.6} />
        <span {...stylex.props(styles.buttonLabel)}>Saved</span>
        {ids.length ? <span {...stylex.props(styles.count)}>{ids.length}</span> : null}
      </button>

      <Sheet open={open} onClose={() => setOpen(false)} title="Your collection" contentScrolls={ids.length > 0}>
        {ids.length === 0 ? (
          <div {...stylex.props(styles.empty)}>
            <p {...stylex.props(styles.emptyTitle)}>Nothing saved yet</p>
            <p {...stylex.props(styles.emptyText)}>
              Use the bookmark on any component to gather the parts for one project, then add them all with one command.
            </p>
          </div>
        ) : (
          <div {...stylex.props(styles.body)}>
            <div {...stylex.props(styles.commandBox)}>
              <div {...stylex.props(styles.boxHead)}>
                <p {...stylex.props(styles.label)}>Add all {ids.length} to your project</p>
                <Switch label="Wrap" on={wrap} onChange={setWrap} />
              </div>
              {/* Each id is kept whole, so a wrapped command breaks only between ids, never at the
                  hyphen in "mobile-header". Unwrapped, it is one line that scrolls sideways. */}
              <code {...stylex.props(styles.code, wrap ? styles.codeWrap : styles.codeLine)}>
                <span {...stylex.props(styles.token)}>npx kaaru add</span>
                {ids.map((id) => (
                  <span key={id}>
                    {" "}
                    <span {...stylex.props(styles.token)}>{id}</span>
                  </span>
                ))}
              </code>
              <div {...stylex.props(styles.actions)}>
                <CopyButton
                  text={command}
                  label="Copy command"
                  variant="solid"
                  toastMessage={`Copied the command for all ${ids.length}`}
                />
                <button type="button" onClick={clear} {...stylex.props(styles.clear)}>
                  Clear all
                </button>
              </div>
            </div>
            <div {...stylex.props(styles.listHead)}>
              <p {...stylex.props(styles.label)}>
                {ids.length} saved
              </p>
              <Switch label="Previews" on={previews} onChange={setPreviews} />
            </div>
            <ul {...stylex.props(styles.list)}>
              {ids.map((id) => (
                <li key={id} {...stylex.props(styles.row, previews && styles.rowWithThumb)}>
                  {previews ? <Thumb id={id} size={sizes?.[id]} /> : null}
                  <Link href={`/${id}`} onClick={() => setOpen(false)} {...stylex.props(styles.rowLink)}>
                    {id}
                  </Link>
                  <span {...stylex.props(styles.rowActions)}>
                    <CopyOne id={id} />
                    <button type="button" onClick={() => remove(id)} aria-label={`Remove ${id}`} data-tip="Remove" {...stylex.props(styles.iconButton)}>
                      <HugeiconsIcon icon={Cancel01Icon} size={15} strokeWidth={1.6} />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Sheet>
    </>
  )
}

const mono = "var(--font-mono), ui-monospace, monospace"

const styles = stylex.create({
  button: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 36,
    paddingInline: { default: 12, [PHONE]: 9 },
    borderWidth: 0,
    borderRadius: 999,
    // No hover fill of its own: the flying highlight (components/flying-hover.tsx) is the hover.
    backgroundColor: "transparent",
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  buttonLabel: { display: { default: "inline", [PHONE]: "none" } },
  count: {
    minWidth: 20,
    height: 20,
    paddingInline: 6,
    display: "inline-grid",
    placeItems: "center",
    borderRadius: 999,
    backgroundColor: "var(--k-tint)",
    fontSize: 12,
    fontWeight: 500,
    fontVariantNumeric: "tabular-nums",
  },
  empty: { display: "flex", flexDirection: "column", gap: 6, paddingInline: 8, paddingBlock: 16 },
  emptyTitle: { margin: 0, fontSize: 15, fontWeight: 500 },
  emptyText: { margin: 0, fontSize: 14, lineHeight: "20px", color: "var(--k-muted)", textWrap: "pretty" },
  // Fills the sheet: the command and the list head stay put, only the list scrolls.
  body: { flex: "1 1 auto", minHeight: 0, display: "flex", flexDirection: "column", gap: 16, paddingInline: 8, paddingTop: 4 },
  commandBox: {
    flexShrink: 0,
    display: "flex",
    flexDirection: "column",
    gap: 10,
    padding: 16,
    paddingTop: 10,
    borderRadius: 16,
    backgroundColor: "var(--k-fill)",
  },
  boxHead: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginRight: -10 },
  label: { margin: 0, fontSize: 13, color: "var(--k-muted)" },
  // The command scrolls (sideways unwrapped, down when long), so it's a tab stop: its ring
  // rounds off around the text, inside the box.
  code: { display: "block", fontFamily: mono, fontSize: 12.5, lineHeight: 1.6, borderRadius: 8 },
  // Wrapped, a long command stops at about a third of the screen (a fifth on phones) and scrolls
  // inside the box, so the list keeps its room.
  codeWrap: { whiteSpace: "normal", maxHeight: { default: "30dvh", [PHONE]: "20dvh" }, overflowY: "auto", scrollbarWidth: "thin" },
  codeLine: {
    whiteSpace: "nowrap",
    overflowX: "auto",
    overscrollBehaviorX: "contain",
    paddingBottom: 4,
    marginBottom: -4,
    scrollbarWidth: "thin",
  },
  token: { whiteSpace: "nowrap" },
  actions: { display: "flex", alignItems: "center", gap: 8 },
  clear: {
    height: 36,
    paddingInline: 12,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-muted)",
    font: "inherit",
    fontSize: 13,
    cursor: "pointer",
  },
  list: {
    listStyle: "none",
    margin: 0,
    // Room inside the scroller for the rings of the buttons and links at its edges.
    padding: 4,
    marginInline: -4,
    marginBlock: -4,
    display: "flex",
    flexDirection: "column",
    minHeight: 0,
    overflowY: "auto",
    overscrollBehavior: "contain",
    scrollbarWidth: "thin",
  },
  listHead: { flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: -8 },
  switchRow: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    height: 32,
    paddingInline: 10,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 13,
    cursor: "pointer",
    ":focus-visible": { outline: "2px solid var(--k-focus)", outlineOffset: 2 },
  },
  track: {
    position: "relative",
    width: 28,
    height: 16,
    borderRadius: 999,
    backgroundColor: "var(--k-line-strong)",
    transitionProperty: "background-color",
    transitionDuration: "150ms",
  },
  trackOn: { backgroundColor: "var(--k-text)" },
  knob: {
    position: "absolute",
    top: 2,
    left: 2,
    width: 12,
    height: 12,
    borderRadius: 999,
    backgroundColor: "var(--k-canvas)",
    transitionProperty: "transform",
    transitionDuration: "150ms",
  },
  knobOn: { transform: "translateX(12px)" },
  row: {
    // Rows keep their height; the list scrolls instead of squeezing them.
    flexShrink: 0,
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    alignItems: "center",
    columnGap: 12,
    minHeight: 44,
    paddingBlock: 6,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "var(--k-line)",
  },
  rowWithThumb: { gridTemplateColumns: "104px minmax(0, 1fr) auto", paddingBlock: 10 },
  thumb: {
    position: "relative",
    display: "block",
    // THUMB_W by THUMB_H.
    width: 104,
    height: 65,
    overflow: "hidden",
    borderRadius: 10,
    backgroundColor: "var(--k-fill)",
  },
  frame: {
    position: "absolute",
    top: 0,
    left: 0,
    borderWidth: 0,
    transformOrigin: "0 0",
    pointerEvents: "none",
  },
  place: (left: number, top: number, scale: number) => ({ left, top, transform: `scale(${scale})` }),
  rowLink: {
    minWidth: 0,
    fontFamily: mono,
    fontSize: 13,
    color: { default: "var(--k-text)", ":hover": "var(--k-muted)" },
    textDecoration: "none",
    overflowWrap: "anywhere",
    // Round corners for the focus ring.
    borderRadius: 6,
  },
  rowActions: { display: "flex", alignItems: "center", gap: 2 },
  iconButton: {
    flexShrink: 0,
    display: "inline-grid",
    placeItems: "center",
    width: 32,
    height: 32,
    padding: 0,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    color: { default: "var(--k-muted)", ":hover": "var(--k-text)" },
    cursor: "pointer",
  },
  iconDone: { color: "var(--k-text)" },
})
