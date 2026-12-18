"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Add01Icon, Bookmark01Icon, Folder01Icon, FolderAddIcon, FolderLibraryIcon, Tick02Icon } from "@hugeicons/core-free-icons"

import { collectionCommand, useCollection, useFolders } from "@/lib/collection"
import { CopyButton } from "./copy-button"
import { toast } from "./toast"

const PHONE = "@media (max-width: 639px)"
const TABLET = "@media (min-width: 640px) and (max-width: 1099px)"

/** One-line name field: Enter keeps it, Esc or an empty blur drops it. */
function NameField({ initial = "", label, onDone }: { initial?: string; label: string; onDone: (name: string | null) => void }) {
  const [value, setValue] = useState(initial)
  return (
    <input
      autoFocus
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") onDone(value.trim() || null)
        if (e.key === "Escape") onDone(null)
      }}
      onBlur={() => onDone(value.trim() || null)}
      placeholder="Folder name"
      aria-label={label}
      maxLength={40}
      {...stylex.props(styles.nameField)}
    />
  )
}

/** The folder button on a saved tile: a short list of folders to tick, and a new one. */
function FolderMenu({ id }: { id: string }) {
  const { folders, create, toggleIn } = useFolders()
  const [open, setOpen] = useState(false)
  const [naming, setNaming] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const inAny = folders.some((f) => f.ids.includes(id))

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) {
        setOpen(false)
        setNaming(false)
      }
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <div ref={ref} {...stylex.props(styles.menuWrap)}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={`Folders for ${id}`}
        data-tip="Add to folder"
        {...stylex.props(styles.menuButton, (open || inAny) && styles.menuButtonOn)}
      >
        <HugeiconsIcon icon={inAny ? Folder01Icon : FolderAddIcon} size={17} strokeWidth={1.6} />
      </button>
      {open ? (
        <div role="group" aria-label={`Folders for ${id}`} {...stylex.props(styles.menu)}>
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
                {...stylex.props(styles.menuItem)}
              >
                <span {...stylex.props(styles.menuName)}>{f.name}</span>
                <span aria-hidden {...stylex.props(styles.menuTick)}>
                  {on ? <HugeiconsIcon icon={Tick02Icon} size={15} strokeWidth={2} /> : null}
                </span>
              </button>
            )
          })}
          {naming ? (
            <div {...stylex.props(styles.menuField)}>
              <NameField
                label="New folder name"
                onDone={(name) => {
                  setNaming(false)
                  if (!name) return
                  create(name, id)
                  toast(`Added ${id} to ${name}`)
                }}
              />
            </div>
          ) : (
            <button type="button" onClick={() => setNaming(true)} {...stylex.props(styles.menuItem, styles.menuNew)}>
              <HugeiconsIcon icon={Add01Icon} size={15} strokeWidth={2} />
              New folder
            </button>
          )}
        </div>
      ) : null}
    </div>
  )
}

/**
 * An open folder with two parts tucked in and a bookmark on top: what this page fills up with.
 */
function EmptyFolder() {
  return (
    <span aria-hidden {...stylex.props(styles.art)}>
      <span {...stylex.props(styles.artTab)} />
      <span {...stylex.props(styles.artBack)} />
      <span {...stylex.props(styles.artCard, styles.artCardLeft)}>
        <span {...stylex.props(styles.artLine, styles.artLineShort)} />
        <span {...stylex.props(styles.artBars)}>
          {[45, 75, 55, 95].map((h, i) => (
            <span key={i} {...stylex.props(styles.artBar, i === 3 && styles.artBarOn)} style={{ height: `${h}%` }} />
          ))}
        </span>
      </span>
      <span {...stylex.props(styles.artCard, styles.artCardRight)}>
        <span {...stylex.props(styles.artDot)} />
        <span {...stylex.props(styles.artLine)} />
        <span {...stylex.props(styles.artLine)} />
        <span {...stylex.props(styles.artLine, styles.artLineShort)} />
      </span>
      <span {...stylex.props(styles.artFront)} />
      <span {...stylex.props(styles.artBadge)}>
        <HugeiconsIcon icon={Bookmark01Icon} size={18} strokeWidth={1.8} />
      </span>
    </span>
  )
}

/**
 * The Saved page: folders across the top, one add command for what's open, and the saved parts
 * as full tiles. Everything lives in this browser, so it renders after the page loads.
 */
export function SavedView({ tiles }: { tiles: { id: string; node: ReactNode }[] }) {
  const { ids, clear } = useCollection()
  const { folders, create, rename, remove } = useFolders()
  const [view, setView] = useState("all")
  const [naming, setNaming] = useState<null | "new" | "rename">(null)
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])

  const folder = folders.find((f) => f.id === view)
  const shown = folder ? folder.ids.filter((id) => ids.includes(id)) : ids
  const byId = new Map(tiles.map((t) => [t.id, t.node]))
  // Newest first, as a saved list is read.
  const list = [...shown].reverse().filter((id) => byId.has(id))

  if (!ready) return <div {...stylex.props(styles.placeholder)} />

  if (ids.length === 0) {
    return (
      <div {...stylex.props(styles.empty, styles.emptyWide)}>
        <EmptyFolder />
        <div {...stylex.props(styles.emptyBody)}>
          <p {...stylex.props(styles.emptyTitle)}>Nothing saved yet</p>
          <p {...stylex.props(styles.emptyText)}>
            Use the bookmark on any component to keep it here. Group what you save into a folder per project, then add a whole folder with one command.
          </p>
          <Link href="/" {...stylex.props(styles.primary)}>
            Browse components
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div {...stylex.props(styles.root)}>
      <div role="tablist" aria-label="Folders" {...stylex.props(styles.folders)}>
        <button
          type="button"
          role="tab"
          aria-selected={!folder}
          onClick={() => {
            setView("all")
            setNaming(null)
          }}
          {...stylex.props(styles.folderCard, !folder && styles.folderOn)}
        >
          <HugeiconsIcon icon={FolderLibraryIcon} size={20} strokeWidth={1.6} />
          <span {...stylex.props(styles.folderName)}>All saved</span>
          <span {...stylex.props(styles.folderCount)}>{ids.length} parts</span>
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
              }}
              {...stylex.props(styles.folderCard, view === f.id && styles.folderOn)}
            >
              <HugeiconsIcon icon={Folder01Icon} size={20} strokeWidth={1.6} />
              <span {...stylex.props(styles.folderName)}>{f.name}</span>
              <span {...stylex.props(styles.folderCount)}>
                {n} {n === 1 ? "part" : "parts"}
              </span>
            </button>
          )
        })}
        {naming === "new" ? (
          <span {...stylex.props(styles.folderCard, styles.folderNew)}>
            <HugeiconsIcon icon={FolderAddIcon} size={20} strokeWidth={1.6} />
            <span {...stylex.props(styles.folderName)}>
              <NameField
                label="New folder name"
                onDone={(name) => {
                  setNaming(null)
                  if (name) setView(create(name))
                }}
              />
            </span>
          </span>
        ) : (
          <button type="button" onClick={() => setNaming("new")} {...stylex.props(styles.folderCard, styles.folderNew)}>
            <HugeiconsIcon icon={FolderAddIcon} size={20} strokeWidth={1.6} />
            <span {...stylex.props(styles.folderName)}>New folder</span>
            <span {...stylex.props(styles.folderCount)}>One per project</span>
          </button>
        )}
      </div>

      <div {...stylex.props(styles.bar)}>
        <div {...stylex.props(styles.barHead)}>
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
            <h2 {...stylex.props(styles.barTitle)}>{folder ? folder.name : "All saved"}</h2>
          )}
          <span {...stylex.props(styles.barActions)}>
            {folder ? (
              <>
                <button type="button" onClick={() => setNaming("rename")} {...stylex.props(styles.textButton)}>
                  Rename
                </button>
                <button
                  type="button"
                  onClick={() => {
                    remove(folder.id)
                    setView("all")
                    toast(`Deleted ${folder.name}. Its parts are still saved.`)
                  }}
                  {...stylex.props(styles.textButton)}
                >
                  Delete folder
                </button>
              </>
            ) : (
              <button type="button" onClick={clear} {...stylex.props(styles.textButton)}>
                Clear all
              </button>
            )}
          </span>
        </div>
        {shown.length ? (
          <div {...stylex.props(styles.command)}>
            <code {...stylex.props(styles.code)}>{collectionCommand(shown)}</code>
            <CopyButton
              text={collectionCommand(shown)}
              label={folder ? `Copy ${shown.length} ${shown.length === 1 ? "part" : "parts"}` : `Copy all ${shown.length}`}
              variant="solid"
              toastMessage={folder ? `Copied the command for ${folder.name}` : `Copied the command for all ${shown.length}`}
            />
          </div>
        ) : null}
      </div>

      {folder && list.length === 0 ? (
        <div {...stylex.props(styles.empty)}>
          <p {...stylex.props(styles.emptyTitle)}>Nothing in {folder.name} yet</p>
          <p {...stylex.props(styles.emptyText)}>Open All saved and use the folder button on a part to put it here.</p>
        </div>
      ) : (
        <ul {...stylex.props(styles.grid)}>
          {list.map((id) => (
            <li key={id} {...stylex.props(styles.cell)}>
              {byId.get(id)}
              <FolderMenu id={id} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const styles = stylex.create({
  root: { display: "flex", flexDirection: "column", gap: 24 },
  placeholder: { minHeight: 400 },
  folders: {
    display: "flex",
    gap: 12,
    overflowX: "auto",
    overscrollBehaviorX: "contain",
    scrollbarWidth: "none",
    padding: 4,
    margin: -4,
  },
  folderCard: {
    flexShrink: 0,
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    width: { default: 200, [PHONE]: 160 },
    height: 112,
    padding: 16,
    borderWidth: 0,
    borderRadius: 18,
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
  folderName: { display: "block", width: "100%", marginTop: "auto", fontSize: 15, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  folderCount: { marginTop: -10, fontSize: 13, color: "var(--k-faint)", fontVariantNumeric: "tabular-nums" },
  nameField: {
    width: "100%",
    minWidth: 0,
    maxWidth: 320,
    height: 34,
    paddingInline: 10,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 10,
    backgroundColor: "var(--k-canvas)",
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 14,
    outline: "none",
    boxSizing: "border-box",
  },
  bar: { display: "flex", flexDirection: "column", gap: 12, padding: 16, borderRadius: 18, backgroundColor: "var(--k-fill)" },
  barHead: { display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 },
  barTitle: { margin: 0, fontSize: 18, fontWeight: 500 },
  barActions: { display: "inline-flex", alignItems: "center", gap: 2, marginRight: -8 },
  textButton: {
    height: 32,
    paddingInline: 10,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-muted)",
    font: "inherit",
    fontSize: 13,
    whiteSpace: "nowrap",
    cursor: "pointer",
  },
  command: { display: "flex", flexWrap: { default: "nowrap", [PHONE]: "wrap" }, alignItems: "center", gap: 12 },
  code: {
    flex: "1 1 auto",
    minWidth: 0,
    fontFamily: "var(--font-mono), ui-monospace, monospace",
    fontSize: 13,
    lineHeight: "20px",
    overflowX: "auto",
    whiteSpace: "nowrap",
    scrollbarWidth: "thin",
  },
  grid: {
    listStyle: "none",
    margin: 0,
    padding: 0,
    display: "grid",
    columnGap: 20,
    rowGap: 32,
    gridTemplateColumns: { default: "repeat(3, minmax(0, 1fr))", [TABLET]: "repeat(2, minmax(0, 1fr))", [PHONE]: "minmax(0, 1fr)" },
  },
  cell: { position: "relative", display: "flex", minWidth: 0 },
  // Beside the tile's bookmark, top right of the preview.
  menuWrap: { position: "absolute", top: 10, right: 54, zIndex: 3 },
  menuButton: {
    display: "inline-grid",
    placeItems: "center",
    width: 36,
    height: 36,
    padding: 0,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line)",
    borderRadius: 999,
    backgroundColor: { default: "var(--k-canvas)", ":hover": "var(--k-fill)" },
    color: { default: "var(--k-muted)", ":hover": "var(--k-text)" },
    cursor: "pointer",
  },
  menuButtonOn: { color: "var(--k-text)" },
  menu: {
    position: "absolute",
    top: "calc(100% + 6px)",
    right: 0,
    minWidth: 200,
    maxWidth: 260,
    display: "flex",
    flexDirection: "column",
    padding: 6,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 14,
    backgroundColor: "var(--k-canvas)",
  },
  menuItem: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    minHeight: 34,
    paddingInline: 10,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 14,
    textAlign: "left",
    cursor: "pointer",
  },
  menuName: { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  menuTick: { display: "inline-grid", placeItems: "center", width: 16 },
  menuNew: { color: "var(--k-muted)" },
  menuField: { padding: 4 },
  empty: { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8, padding: 40, borderRadius: 24, backgroundColor: "var(--k-fill)" },
  // With nothing saved: the drawing beside the words, above them on phones.
  emptyWide: {
    flexDirection: { default: "row", [PHONE]: "column" },
    alignItems: { default: "center", [PHONE]: "flex-start" },
    gap: { default: 48, [PHONE]: 24 },
    padding: { default: 48, [PHONE]: 24 },
  },
  emptyBody: { display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8, minWidth: 0 },
  art: { position: "relative", flexShrink: 0, display: "block", width: 200, height: 150 },
  artTab: { position: "absolute", left: 14, top: 22, width: 64, height: 24, borderTopLeftRadius: 10, borderTopRightRadius: 10, backgroundColor: "var(--k-faint)", opacity: 0.45 },
  artBack: { position: "absolute", left: 14, right: 14, top: 36, bottom: 8, borderRadius: 14, backgroundColor: "var(--k-faint)", opacity: 0.45 },
  artCard: {
    position: "absolute",
    display: "flex",
    flexDirection: "column",
    gap: 5,
    width: 70,
    height: 76,
    padding: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line)",
    backgroundColor: "var(--k-canvas)",
    boxSizing: "border-box",
  },
  artCardLeft: { left: 40, top: 10, transform: "rotate(-9deg)" },
  artCardRight: { left: 96, top: 4, transform: "rotate(7deg)" },
  artLine: { height: 5, borderRadius: 3, backgroundColor: "var(--k-line-strong)" },
  artLineShort: { width: "55%" },
  artDot: { width: 12, height: 12, borderRadius: 999, backgroundColor: "#3e63dd", marginBottom: 2 },
  artBars: { flex: 1, display: "flex", alignItems: "flex-end", gap: 4 },
  artBar: { flex: 1, borderRadius: 2, backgroundColor: "var(--k-line-strong)" },
  artBarOn: { backgroundColor: "#3e63dd" },
  // The folder's front, in front of the cards' lower halves.
  artFront: {
    position: "absolute",
    left: 6,
    right: 6,
    top: 66,
    bottom: 0,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    backgroundColor: "color-mix(in srgb, var(--k-line-strong) 55%, var(--k-canvas))",
    transform: "skewX(-4deg)",
  },
  artBadge: {
    position: "absolute",
    right: 4,
    top: 56,
    display: "grid",
    placeItems: "center",
    width: 40,
    height: 40,
    borderRadius: 999,
    backgroundColor: "var(--k-text)",
    color: "var(--k-canvas)",
  },
  emptyTitle: { margin: 0, fontSize: 20, fontWeight: 500 },
  emptyText: { margin: 0, maxWidth: 520, fontSize: 14, lineHeight: "21px", color: "var(--k-muted)" },
  primary: {
    marginTop: 8,
    display: "inline-flex",
    alignItems: "center",
    height: 40,
    paddingInline: 18,
    borderRadius: 999,
    backgroundColor: "var(--k-text)",
    color: "var(--k-canvas)",
    fontSize: 14,
    fontWeight: 500,
    textDecoration: "none",
  },
})
