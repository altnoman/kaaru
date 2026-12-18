"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Add01Icon,
  ArrowRight01Icon,
  Bookmark01Icon,
  Cancel01Icon,
  Copy01Icon,
  Folder01Icon,
  FolderAddIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"

import { collectionCommand, OPEN_COLLECTION, useCollection, useFolders } from "@/lib/collection"
import { CopyButton } from "./copy-button"
import { Sheet } from "./sheet"
import { toast } from "./toast"

const PHONE = "@media (max-width: 639px)"

// Thumbnails frame each variant's own preview at its listed size (plus the preview page's 24px
// padding), then scale it down to fit the box.
const THUMB_W = 88
const THUMB_H = 56
const PAD = 24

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
    <button
      type="button"
      onClick={copy}
      aria-label={done ? `Copied the command for ${id}` : `Copy the add command for ${id}`}
      data-tip={done ? "Copied" : "Copy add command"}
      {...stylex.props(styles.iconButton, styles.notPhone, done && styles.iconOn)}
    >
      <HugeiconsIcon icon={done ? Tick02Icon : Copy01Icon} size={16} strokeWidth={1.6} />
    </button>
  )
}

type Info = { width: number; height: number; bleed: boolean; name: string }
let infoPromise: Promise<Record<string, Info>> | null = null

/** Preview size and readable name for every variant, read once from registry.json. */
function loadInfo(): Promise<Record<string, Info>> {
  infoPromise ??= fetch("/registry.json")
    .then((r) => r.json())
    .then(
      (d: {
        categories: { id: string; title: string; variants: { id: string; title: string; familyTitle: string; preview: { width: number; height: number } }[] }[]
      }) => {
        const out: Record<string, Info> = {}
        for (const c of d.categories)
          for (const v of c.variants)
            out[v.id] = {
              ...v.preview,
              // Sidebars render edge to edge on the preview page, everything else sits in its padding.
              bleed: c.id === "sidebar",
              // Named the way the grid names it: "Busylamp sidebars", or the variant's own title.
              name: v.title === v.familyTitle ? `${v.familyTitle} ${c.title.toLowerCase()}` : v.title,
            }
        return out
      },
    )
    .catch(() => {
      infoPromise = null
      return {}
    })
  return infoPromise
}

function useInfo(enabled: boolean) {
  const [info, setInfo] = useState<Record<string, Info> | null>(null)
  useEffect(() => {
    if (!enabled || info) return
    let live = true
    loadInfo().then((s) => live && setInfo(s))
    return () => {
      live = false
    }
  }, [enabled, info])
  return info
}

function Thumb({ id, size }: { id: string; size?: Info }) {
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
      placeholder="Folder name"
      aria-label={label}
      maxLength={40}
      {...stylex.props(styles.nameField)}
    />
  )
}

/** The top bar's "Saved" button and the sheet with the saved parts, their folders and one add command. */
export function Collection() {
  const { ids, remove, clear } = useCollection()
  const { folders, create, rename, remove: removeFolder, toggleIn } = useFolders()
  const [open, setOpen] = useState(false)
  // Which folder is open ("all" for everything), whose folder list is showing, which name is
  // being typed, and whether Clear all is waiting for a yes.
  const [view, setView] = useState("all")
  const [pick, setPick] = useState<string | null>(null)
  const [naming, setNaming] = useState<null | "new" | "new-pick" | "rename">(null)
  const [confirming, setConfirming] = useState(false)
  const info = useInfo(open && ids.length > 0)
  const pathname = usePathname()
  useEffect(() => setOpen(false), [pathname])

  // "Add to folder" on a save toast opens the sheet at that part's folder list.
  useEffect(() => {
    const onOpen = (e: Event) => {
      const want = (e as CustomEvent<{ pick?: string }>).detail?.pick ?? null
      setView("all")
      setNaming(null)
      setConfirming(false)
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
  const nameOf = (id: string) => info?.[id]?.name ?? id

  const show = (next: string) => {
    setView(next)
    setNaming(null)
    setPick(null)
    setConfirming(false)
  }
  const makeFolder = (name: string | null) => {
    const fromPick = naming === "new-pick" && pick
    setNaming(null)
    if (!name) return
    // Made from a part's folder list, the part goes straight in and the list stays put.
    const id = create(name, fromPick ? pick : undefined)
    if (fromPick) toast(`Added ${nameOf(pick)} to ${name}`)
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
            {/* Folders: one row of pills, the open one tinted. */}
            <div role="tablist" aria-label="Folders" {...stylex.props(styles.pills)}>
              <button type="button" role="tab" aria-selected={!folder} onClick={() => show("all")} {...stylex.props(styles.pill, !folder && styles.pillOn)}>
                All saved
                <span {...stylex.props(styles.pillCount)}>{ids.length}</span>
              </button>
              {folders.map((f) => {
                const n = f.ids.filter((id) => ids.includes(id)).length
                return (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={view === f.id}
                    onClick={() => show(f.id)}
                    {...stylex.props(styles.pill, view === f.id && styles.pillOn)}
                  >
                    <HugeiconsIcon icon={Folder01Icon} size={15} strokeWidth={1.6} />
                    {f.name}
                    {n ? <span {...stylex.props(styles.pillCount)}>{n}</span> : null}
                  </button>
                )
              })}
              {naming === "new" ? (
                <span {...stylex.props(styles.pillField)}>
                  <NameField label="New folder name" onDone={makeFolder} />
                </span>
              ) : (
                <button type="button" onClick={() => setNaming("new")} {...stylex.props(styles.pill, styles.pillNew)}>
                  <HugeiconsIcon icon={Add01Icon} size={14} strokeWidth={2} />
                  New folder
                </button>
              )}
            </div>

            {/* The open folder's own tools, in one quiet line. */}
            {folder ? (
              <div {...stylex.props(styles.folderBar)}>
                {naming === "rename" ? (
                  <NameField
                    initial={folder.name}
                    label="Folder name"
                    onDone={(name) => {
                      setNaming(null)
                      if (name) rename(folder.id, name)
                    }}
                  />
                ) : (
                  <>
                    <span {...stylex.props(styles.folderNote)}>
                      {shown.length} {shown.length === 1 ? "part" : "parts"} in {folder.name}
                    </span>
                    <button type="button" onClick={() => setNaming("rename")} {...stylex.props(styles.textButton)}>
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        removeFolder(folder.id)
                        show("all")
                        toast(`Deleted ${folder.name}. Its parts are still saved.`)
                      }}
                      {...stylex.props(styles.textButton)}
                    >
                      Delete folder
                    </button>
                  </>
                )}
              </div>
            ) : null}

            {/* One line: the command scrolls sideways, the copy button stays in reach. */}
            {shown.length ? (
              <div {...stylex.props(styles.command)}>
                <code tabIndex={0} aria-label="Add command" {...stylex.props(styles.code)}>
                  {command}
                </code>
                <CopyButton
                  text={command}
                  label={shown.length === 1 ? "Copy" : `Copy ${shown.length}`}
                  variant="solid"
                  toastMessage={folder ? `Copied the command for ${folder.name}` : `Copied the command for all ${shown.length}`}
                />
              </div>
            ) : null}

            {folder && shown.length === 0 ? (
              <div {...stylex.props(styles.empty)}>
                <p {...stylex.props(styles.emptyTitle)}>Nothing in {folder.name} yet</p>
                <p {...stylex.props(styles.emptyText)}>Open All saved and use Folders on a part, or choose Add to folder when you save one.</p>
              </div>
            ) : (
              <ul {...stylex.props(styles.list)}>
                {shown.map((id) => {
                  const inFolders = folders.filter((f) => f.ids.includes(id))
                  const picking = pick === id
                  return (
                    <li key={id} id={`saved-${id}`} {...stylex.props(styles.row)}>
                      <div {...stylex.props(styles.rowMain)}>
                        <Thumb id={id} size={info?.[id]} />
                        <div {...stylex.props(styles.rowText)}>
                          <Link href={`/${id}`} onClick={() => setOpen(false)} {...stylex.props(styles.rowName)}>
                            {nameOf(id)}
                          </Link>
                          <span {...stylex.props(styles.rowId)}>{id}</span>
                          {inFolders.length ? (
                            <span {...stylex.props(styles.rowFolders)}>
                              <HugeiconsIcon icon={Folder01Icon} size={12} strokeWidth={1.8} />
                              {inFolders.map((f) => f.name).join(", ")}
                            </span>
                          ) : null}
                        </div>
                        <div {...stylex.props(styles.rowActions)}>
                          <button
                            type="button"
                            onClick={() => {
                              setPick(picking ? null : id)
                              setNaming(null)
                            }}
                            aria-expanded={picking}
                            data-tip="Choose its folders"
                            {...stylex.props(styles.folderToggle, picking && styles.folderToggleOn)}
                          >
                            <HugeiconsIcon icon={inFolders.length ? Folder01Icon : FolderAddIcon} size={15} strokeWidth={1.6} />
                            Folders
                          </button>
                          <CopyOne id={id} />
                          <button
                            type="button"
                            onClick={() => (folder ? toggleIn(folder.id, id) : remove(id))}
                            aria-label={folder ? `Take ${nameOf(id)} out of ${folder.name}` : `Remove ${nameOf(id)}`}
                            data-tip={folder ? "Take out of this folder" : "Remove from saved"}
                            {...stylex.props(styles.iconButton)}
                          >
                            <HugeiconsIcon icon={Cancel01Icon} size={16} strokeWidth={1.6} />
                          </button>
                        </div>
                      </div>

                      {/* Its folders as a checklist: a tick for each it is in. */}
                      {picking ? (
                        <div role="group" aria-label={`Folders for ${nameOf(id)}`} {...stylex.props(styles.checklist)}>
                          <p {...stylex.props(styles.checkHead)}>Keep {nameOf(id)} in</p>
                          {folders.map((f) => {
                            const on = f.ids.includes(id)
                            return (
                              <button
                                key={f.id}
                                type="button"
                                role="checkbox"
                                aria-checked={on}
                                onClick={() => toggleIn(f.id, id)}
                                {...stylex.props(styles.check)}
                              >
                                <span aria-hidden {...stylex.props(styles.box, on && styles.boxOn)}>
                                  {on ? <HugeiconsIcon icon={Tick02Icon} size={12} strokeWidth={2.4} /> : null}
                                </span>
                                <span {...stylex.props(styles.checkName)}>{f.name}</span>
                              </button>
                            )
                          })}
                          {naming === "new-pick" ? (
                            <div {...stylex.props(styles.checkField)}>
                              <NameField label="New folder name" onDone={makeFolder} />
                            </div>
                          ) : (
                            <button type="button" onClick={() => setNaming("new-pick")} {...stylex.props(styles.check, styles.checkNew)}>
                              <span aria-hidden {...stylex.props(styles.box, styles.boxNew)}>
                                <HugeiconsIcon icon={Add01Icon} size={12} strokeWidth={2.2} />
                              </span>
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

            {/* The way to the full page, and the one destructive action behind a yes. */}
            <div {...stylex.props(styles.footer)}>
              {confirming ? (
                <span {...stylex.props(styles.confirm)}>
                  <span {...stylex.props(styles.folderNote)}>Remove all {ids.length} saved?</span>
                  <button
                    type="button"
                    onClick={() => {
                      clear()
                      setConfirming(false)
                      toast("Cleared your collection")
                    }}
                    {...stylex.props(styles.textButton, styles.textStrong)}
                  >
                    Remove all
                  </button>
                  <button type="button" onClick={() => setConfirming(false)} {...stylex.props(styles.textButton)}>
                    Keep
                  </button>
                </span>
              ) : (
                <button type="button" onClick={() => setConfirming(true)} {...stylex.props(styles.textButton)}>
                  Clear all
                </button>
              )}
              <Link href="/saved" onClick={() => setOpen(false)} {...stylex.props(styles.pageLink)}>
                Open the Saved page
                <HugeiconsIcon icon={ArrowRight01Icon} size={16} strokeWidth={1.8} />
              </Link>
            </div>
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
  // Fills the sheet: folders, command and footer stay put; only the list scrolls.
  body: { flex: "1 1 auto", minHeight: 0, display: "flex", flexDirection: "column", gap: 14, paddingInline: 8, paddingTop: 2 },
  pills: {
    flexShrink: 0,
    display: "flex",
    gap: 6,
    overflowX: "auto",
    overscrollBehaviorX: "contain",
    scrollbarWidth: "none",
    padding: 3,
    margin: -3,
  },
  pill: {
    flexShrink: 0,
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 34,
    paddingInline: 14,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 14,
    whiteSpace: "nowrap",
    cursor: "pointer",
    ":focus-visible": { outline: "2px solid var(--k-focus)", outlineOffset: 2 },
  },
  pillOn: { backgroundColor: { default: "var(--k-text)", ":hover": "var(--k-text)" }, color: "var(--k-canvas)" },
  pillCount: { fontSize: 12, opacity: 0.6, fontVariantNumeric: "tabular-nums" },
  pillNew: {
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "var(--k-line-strong)",
    color: "var(--k-muted)",
  },
  pillField: { flexShrink: 0, width: 180 },
  folderBar: { flexShrink: 0, display: "flex", alignItems: "center", gap: 2, marginTop: -4, minHeight: 32 },
  folderNote: { flex: "1 1 auto", minWidth: 0, fontSize: 13, color: "var(--k-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  textButton: {
    flexShrink: 0,
    height: 32,
    paddingInline: 10,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    color: { default: "var(--k-muted)", ":hover": "var(--k-text)" },
    font: "inherit",
    fontSize: 13,
    whiteSpace: "nowrap",
    cursor: "pointer",
  },
  textStrong: { color: "var(--k-text)", fontWeight: 500 },
  command: {
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    gap: 10,
    paddingLeft: 16,
    paddingRight: 6,
    paddingBlock: 6,
    borderRadius: 999,
    backgroundColor: "var(--k-fill)",
  },
  code: {
    flex: "1 1 auto",
    minWidth: 0,
    fontFamily: mono,
    fontSize: 12.5,
    lineHeight: "20px",
    whiteSpace: "nowrap",
    overflowX: "auto",
    scrollbarWidth: "none",
    borderRadius: 6,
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
    flex: "1 1 auto",
    overflowY: "auto",
    overscrollBehavior: "contain",
    scrollbarWidth: "thin",
  },
  row: {
    flexShrink: 0,
    display: "flex",
    flexDirection: "column",
    paddingBlock: 10,
    borderTopWidth: { default: 1, ":first-child": 0 },
    borderTopStyle: "solid",
    borderTopColor: "var(--k-line)",
  },
  rowMain: { display: "flex", alignItems: "center", gap: 14 },
  thumb: {
    position: "relative",
    flexShrink: 0,
    display: "block",
    // THUMB_W by THUMB_H.
    width: 88,
    height: 56,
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
  rowText: { flex: "1 1 auto", minWidth: 0, display: "flex", flexDirection: "column", gap: 2 },
  rowName: {
    fontSize: 14,
    fontWeight: 500,
    color: { default: "var(--k-text)", ":hover": "var(--k-muted)" },
    textDecoration: "none",
    overflow: "hidden",
    textOverflow: { default: "ellipsis", [PHONE]: "clip" },
    whiteSpace: { default: "nowrap", [PHONE]: "normal" },
    borderRadius: 6,
  },
  rowId: { fontFamily: mono, fontSize: 12, color: "var(--k-faint)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  rowFolders: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    fontSize: 12,
    color: "var(--k-muted)",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  rowActions: { flexShrink: 0, display: "flex", alignItems: "center", gap: 2 },
  folderToggle: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 32,
    paddingLeft: { default: 10, [PHONE]: 8 },
    paddingRight: { default: 12, [PHONE]: 8 },
    marginRight: 2,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: { default: 13, [PHONE]: 0 },
    whiteSpace: "nowrap",
    cursor: "pointer",
  },
  folderToggleOn: { backgroundColor: { default: "var(--k-tint)", ":hover": "var(--k-tint)" } },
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
  iconOn: { color: "var(--k-text)" },
  // Phones copy from the command line at the top; the row keeps its room for the name.
  notPhone: { display: { default: "inline-grid", [PHONE]: "none" } },
  // Opens under the row, lined up with its text.
  checklist: {
    display: "flex",
    flexDirection: "column",
    marginTop: 10,
    marginLeft: { default: 102, [PHONE]: 0 },
    padding: 6,
    borderRadius: 14,
    backgroundColor: "var(--k-fill)",
  },
  checkHead: { margin: 0, paddingInline: 10, paddingTop: 6, paddingBottom: 4, fontSize: 12, color: "var(--k-muted)" },
  check: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    minHeight: 36,
    paddingInline: 10,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 14,
    textAlign: "left",
    cursor: "pointer",
  },
  checkName: { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  checkNew: { color: "var(--k-muted)" },
  checkField: { padding: 4 },
  box: {
    flexShrink: 0,
    display: "inline-grid",
    placeItems: "center",
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-canvas)",
    boxSizing: "border-box",
  },
  boxOn: { borderColor: "var(--k-text)", backgroundColor: "var(--k-text)" },
  boxNew: { borderStyle: "dashed", color: "var(--k-muted)", backgroundColor: "transparent" },
  nameField: {
    width: "100%",
    minWidth: 0,
    height: 34,
    paddingInline: 12,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 999,
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
  },
  footer: {
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    paddingTop: 12,
    paddingBottom: 4,
    marginLeft: -10,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "var(--k-line)",
  },
  confirm: { display: "inline-flex", alignItems: "center", gap: 2, minWidth: 0, paddingLeft: 10 },
  pageLink: {
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    height: 36,
    paddingInline: 16,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    fontSize: 14,
    fontWeight: 500,
    textDecoration: "none",
    whiteSpace: "nowrap",
  },
})
