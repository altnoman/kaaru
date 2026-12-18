"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Add01Icon, Bookmark01Icon, Cancel01Icon, Copy01Icon, Folder01Icon, FolderAddIcon, FolderLibraryIcon, Tick02Icon } from "@hugeicons/core-free-icons"

import { collectionCommand, OPEN_COLLECTION, useCollection, useFolders } from "@/lib/collection"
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

/** A one-line name field for a new or renamed folder: Enter keeps it, Esc or an empty blur drops it. */
function NameField({ initial = "", label, onDone }: { initial?: string; label: string; onDone: (name: string | null) => void }) {
  const [value, setValue] = useState(initial)
  return (
    <input
      autoFocus
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onDone(value.trim() || null)
        if (e.key === "Escape") {
          // Esc closes the field, not the sheet around it.
          e.preventDefault()
          e.stopPropagation()
          onDone(null)
        }
      }}
      onBlur={() => onDone(value.trim() || null)}
      onClick={(e) => e.stopPropagation()}
      placeholder="Folder name"
      aria-label={label}
      maxLength={40}
      {...stylex.props(styles.nameField)}
    />
  )
}

/** The top bar's "Saved" button and the sheet with the saved parts and one add command. */
export function Collection() {
  const { ids, remove, clear } = useCollection()
  const { folders, create, rename, remove: removeFolder, toggleIn } = useFolders()
  const [open, setOpen] = useState(false)
  // Which folder is open ("all" for everything saved), whose folder choice is showing, and
  // which name is being typed.
  const [view, setView] = useState("all")
  const [pick, setPick] = useState<string | null>(null)
  const [naming, setNaming] = useState<null | "new" | "new-pick" | "rename">(null)
  const [previews, setPreviews] = usePref(PREVIEWS_KEY)
  const [wrap, setWrap] = usePref(WRAP_KEY)
  const sizes = useSizes(open && previews && ids.length > 0)
  const pathname = usePathname()
  useEffect(() => setOpen(false), [pathname])

  // "Add to folder" on a save toast opens the sheet at that part's folder choice.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const want = (e as CustomEvent<{ pick?: string }>).detail?.pick ?? null
      setView("all")
      setNaming(null)
      setPick(want)
      setOpen(true)
    }
    window.addEventListener(OPEN_COLLECTION, onOpen)
    return () => window.removeEventListener(OPEN_COLLECTION, onOpen)
  }, [])
  useEffect(() => {
    if (!open || !pick) return
    const t = window.setTimeout(() => document.getElementById(`saved-${pick}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 450)
    return () => window.clearTimeout(t)
  }, [open, pick])

  const folder = folders.find((f) => f.id === view)
  const shown = folder ? folder.ids.filter((id) => ids.includes(id)) : ids
  const command = collectionCommand(shown)

  const makeFolder = (name: string | null) => {
    setNaming(null)
    if (!name) return
    // Made from a part's folder choice, the part goes straight in and the list stays put.
    const fromPick = naming === "new-pick" && pick
    const id = create(name, fromPick ? pick : undefined)
    if (fromPick) toast(`Added ${pick} to ${name}`)
    else setView(id)
  }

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
            <div role="tablist" aria-label="Folders" {...stylex.props(styles.folders)}>
              <button
                type="button"
                role="tab"
                aria-selected={!folder}
                onClick={() => {
                  setView("all")
                  setPick(null)
                }}
                {...stylex.props(styles.folderCard, !folder && styles.folderOn)}
              >
                <HugeiconsIcon icon={FolderLibraryIcon} size={18} strokeWidth={1.6} />
                <span {...stylex.props(styles.folderName)}>All saved</span>
                <span {...stylex.props(styles.folderCount)}>{ids.length}</span>
              </button>
              {folders.map((f) => {
                const n = f.ids.filter((id) => ids.includes(id)).length
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={view === f.id}
                    onClick={() => {
                      setView(f.id)
                      setNaming(null)
                      setPick(null)
                    }}
                    {...stylex.props(styles.folderCard, view === f.id && styles.folderOn)}
                  >
                    <HugeiconsIcon icon={Folder01Icon} size={18} strokeWidth={1.6} />
                    <span {...stylex.props(styles.folderName)}>{f.name}</span>
                    <span {...stylex.props(styles.folderCount)}>{n}</span>
                  </button>
                )
              })}
              {naming === "new" ? (
                <span {...stylex.props(styles.folderCard, styles.folderNew)}>
                  <HugeiconsIcon icon={FolderAddIcon} size={18} strokeWidth={1.6} />
                  <NameField label="New folder name" onDone={makeFolder} />
                </span>
              ) : (
                <button type="button" onClick={() => setNaming("new")} {...stylex.props(styles.folderCard, styles.folderNew)}>
                  <HugeiconsIcon icon={FolderAddIcon} size={18} strokeWidth={1.6} />
                  <span {...stylex.props(styles.folderName)}>New folder</span>
                  <span {...stylex.props(styles.folderCount)}>One per project</span>
                </button>
              )}
            </div>

            {shown.length ? (
              <div {...stylex.props(styles.commandBox)}>
                <div {...stylex.props(styles.boxHead)}>
                  <p {...stylex.props(styles.label)}>
                    {folder ? `Add all ${shown.length} in ${folder.name}` : `Add all ${shown.length} to your project`}
                  </p>
                  <Switch label="Wrap" on={wrap} onChange={setWrap} />
                </div>
                {/* Each id is kept whole, so a wrapped command breaks only between ids, never at the
                    hyphen in "mobile-header". Unwrapped, it is one line that scrolls sideways. */}
                <code {...stylex.props(styles.code, wrap ? styles.codeWrap : styles.codeLine)}>
                  <span {...stylex.props(styles.token)}>npx kaaru add</span>
                  {shown.map((id) => (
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
                    toastMessage={folder ? `Copied the command for ${folder.name}` : `Copied the command for all ${shown.length}`}
                  />
                  {folder ? null : (
                    <button type="button" onClick={clear} {...stylex.props(styles.clear)}>
                      Clear all
                    </button>
                  )}
                </div>
              </div>
            ) : null}

            <div {...stylex.props(styles.listHead)}>
              {folder && naming === "rename" ? (
                <NameField
                  initial={folder.name}
                  label="Folder name"
                  onDone={(name) => {
                    setNaming(null)
                    if (name) rename(folder.id, name)
                  }}
                />
              ) : (
                <p {...stylex.props(styles.label)}>{folder ? `${folder.name} · ${shown.length}` : `${ids.length} saved`}</p>
              )}
              <span {...stylex.props(styles.headActions)}>
                <Link href="/saved" onClick={() => setOpen(false)} {...stylex.props(styles.clear, styles.pageLink)}>
                  Open the Saved page
                </Link>
                {folder ? (
                  <>
                    <button type="button" onClick={() => setNaming("rename")} {...stylex.props(styles.clear)}>
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        removeFolder(folder.id)
                        setView("all")
                        toast(`Deleted ${folder.name}. Its parts are still saved.`)
                      }}
                      {...stylex.props(styles.clear)}
                    >
                      Delete folder
                    </button>
                  </>
                ) : null}
                <Switch label="Previews" on={previews} onChange={setPreviews} />
              </span>
            </div>

            {folder && shown.length === 0 ? (
              <div {...stylex.props(styles.empty)}>
                <p {...stylex.props(styles.emptyTitle)}>Nothing in {folder.name} yet</p>
                <p {...stylex.props(styles.emptyText)}>
                  Open All saved and use the folder button on a part, or choose Add to folder when you save one.
                </p>
              </div>
            ) : (
              <ul {...stylex.props(styles.list)}>
                {shown.map((id) => {
                  const inFolders = folders.filter((f) => f.ids.includes(id))
                  const picking = pick === id
                  return (
                    <li key={id} id={`saved-${id}`} {...stylex.props(styles.row, previews && styles.rowWithThumb)}>
                      {previews ? <Thumb id={id} size={sizes?.[id]} /> : null}
                      <span {...stylex.props(styles.rowMain)}>
                        <Link href={`/${id}`} onClick={() => setOpen(false)} {...stylex.props(styles.rowLink)}>
                          {id}
                        </Link>
                        {!folder && inFolders.length ? (
                          <span {...stylex.props(styles.rowFolders)}>{inFolders.map((f) => f.name).join(", ")}</span>
                        ) : null}
                      </span>
                      <span {...stylex.props(styles.rowActions)}>
                        <button
                          type="button"
                          onClick={() => setPick(picking ? null : id)}
                          aria-expanded={picking}
                          aria-label={`Folders for ${id}`}
                          data-tip="Add to folder"
                          {...stylex.props(styles.iconButton, (picking || inFolders.length > 0) && styles.iconDone)}
                        >
                          <HugeiconsIcon icon={inFolders.length ? Folder01Icon : FolderAddIcon} size={15} strokeWidth={1.6} />
                        </button>
                        <CopyOne id={id} />
                        <button
                          type="button"
                          onClick={() => (folder ? toggleIn(folder.id, id) : remove(id))}
                          aria-label={folder ? `Take ${id} out of ${folder.name}` : `Remove ${id}`}
                          data-tip={folder ? "Take out of folder" : "Remove"}
                          {...stylex.props(styles.iconButton)}
                        >
                          <HugeiconsIcon icon={Cancel01Icon} size={15} strokeWidth={1.6} />
                        </button>
                      </span>
                      {picking ? (
                        <div role="group" aria-label={`Folders for ${id}`} {...stylex.props(styles.picker)}>
                          {folders.map((f) => {
                            const on = f.ids.includes(id)
                            return (
                              <button
                                key={f.id}
                                type="button"
                                aria-pressed={on}
                                onClick={() => {
                                  toggleIn(f.id, id)
                                  toast(on ? `Took ${id} out of ${f.name}` : `Added ${id} to ${f.name}`)
                                }}
                                {...stylex.props(styles.pickChip, on && styles.pickChipOn)}
                              >
                                {on ? <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2} /> : null}
                                {f.name}
                              </button>
                            )
                          })}
                          {naming === "new-pick" ? (
                            <span {...stylex.props(styles.pickChip)}>
                              <NameField label="New folder name" onDone={makeFolder} />
                            </span>
                          ) : (
                            <button type="button" onClick={() => setNaming("new-pick")} {...stylex.props(styles.pickChip, styles.pickNew)}>
                              <HugeiconsIcon icon={Add01Icon} size={14} strokeWidth={2} />
                              New folder
                            </button>
                          )}
                        </div>
                      ) : null}
                    </li>
                  )
                })}
              </ul>
            )}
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
    whiteSpace: "nowrap",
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
  listHead: { flexShrink: 0, display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", columnGap: 8, rowGap: 2, marginBottom: -8 },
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
  rowMain: { minWidth: 0, display: "flex", flexDirection: "column", gap: 2 },
  rowFolders: { fontSize: 12, color: "var(--k-faint)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  pageLink: { display: "inline-flex", alignItems: "center", color: "var(--k-text)", textDecoration: "none" },
  headActions: { display: "inline-flex", alignItems: "center", gap: 2, marginRight: -10, marginLeft: "auto", whiteSpace: "nowrap" },
  // Folders sit in one row that scrolls sideways, so the list below keeps its room.
  folders: {
    flexShrink: 0,
    display: "flex",
    gap: 8,
    overflowX: "auto",
    overscrollBehaviorX: "contain",
    scrollbarWidth: "none",
    padding: 4,
    margin: -4,
  },
  folderCard: {
    flexShrink: 0,
    display: "grid",
    gridTemplateColumns: "auto minmax(0, 1fr)",
    gridTemplateRows: "auto auto",
    columnGap: 8,
    rowGap: 2,
    alignItems: "center",
    width: 160,
    height: 64,
    paddingInline: 14,
    borderWidth: 0,
    borderRadius: 14,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    font: "inherit",
    textAlign: "left",
    cursor: "pointer",
    boxSizing: "border-box",
    ":focus-visible": { outline: "2px solid var(--k-focus)", outlineOffset: 2 },
  },
  folderOn: { backgroundColor: { default: "var(--k-tint)", ":hover": "var(--k-tint)" } },
  folderNew: {
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "var(--k-line-strong)",
    color: "var(--k-muted)",
  },
  folderName: { gridColumn: 2, fontSize: 14, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  folderCount: { gridColumn: 2, fontSize: 12, color: "var(--k-faint)", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  nameField: {
    gridColumn: 2,
    minWidth: 0,
    width: "100%",
    height: 30,
    paddingInline: 8,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 8,
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 13,
    outline: "none",
  },
  // The folder choice opens under the row, across its full width.
  picker: { gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", gap: 6, paddingTop: 10 },
  pickChip: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 32,
    paddingInline: 12,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 13,
    cursor: "pointer",
  },
  pickChipOn: { backgroundColor: { default: "var(--k-tint)", ":hover": "var(--k-tint)" }, fontWeight: 500 },
  pickNew: { color: "var(--k-muted)", backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" } },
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
