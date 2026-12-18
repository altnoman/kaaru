"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  Add01Icon,
  Bookmark01Icon,
  Cancel01Icon,
  Delete02Icon,
  Folder01Icon,
  FolderAddIcon,
  FolderRemoveIcon,
  MoreHorizontalIcon,
  PencilEdit01Icon,
} from "@hugeicons/core-free-icons"

import { byRecent, collectionCommand, useCollection, useFolders } from "@/lib/collection"
import { CopyButton } from "./copy-button"
import { FolderChecklist } from "./folder-checklist"
import { FilterSelect } from "./filters"
import { RailLayout } from "./rail-layout"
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
        if (e.key === "Escape") {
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

/** The folder button on a saved tile: a short list of folders to tick, and a new one. */
function FolderMenu({ id, name }: { id: string; name: string }) {
  const { folders } = useFolders()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const inAny = folders.some((f) => f.ids.includes(id))

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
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
        aria-label={`Folders for ${name}`}
        data-tip="Choose its folders"
        {...stylex.props(styles.menuButton, (open || inAny) && styles.menuButtonOn)}
      >
        <HugeiconsIcon icon={inAny ? Folder01Icon : FolderAddIcon} size={17} strokeWidth={1.6} />
      </button>
      {open ? (
        <div {...stylex.props(styles.menu)}>
          <FolderChecklist id={id} name={name} />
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

type Mode = "list" | "new" | "rename" | "clear"

/**
 * Everything you can do to folders and the collection, behind one "⋯" next to the Folder pill.
 * The popover is fixed to the screen so the sideways-scrolling toolbar row can't clip it.
 */
function FolderActions({ view, setView }: { view: string; setView: (v: string) => void }) {
  const { ids, clear } = useCollection()
  const { folders, create, rename, remove, removeMany, restore } = useFolders()
  const folder = folders.find((f) => f.id === view)
  const empties = folders.filter((f) => !f.ids.some((id) => ids.includes(id)))
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<Mode>("list")
  const [at, setAt] = useState({ top: 0, left: 0 })
  const button = useRef<HTMLButtonElement>(null)
  const newButton = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  const close = () => {
    setOpen(false)
    setMode("list")
  }
  // Both buttons open the same panel under themselves: New folder straight at the name field.
  const toggle = (start: Mode, from: HTMLButtonElement | null) => {
    if (open && mode === start) return close()
    const r = from?.getBoundingClientRect()
    if (r) setAt({ top: r.bottom + 8, left: Math.max(12, Math.min(r.left, window.innerWidth - 292)) })
    setMode(start)
    setOpen(true)
  }

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (!panel.current?.contains(t) && !button.current?.contains(t) && !newButton.current?.contains(t)) close()
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close()
    // The panel is pinned to where the button was; scrolling the page would leave it behind.
    const onScroll = () => close()
    document.addEventListener("pointerdown", onDown)
    document.addEventListener("keydown", onKey)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      document.removeEventListener("pointerdown", onDown)
      document.removeEventListener("keydown", onKey)
      window.removeEventListener("scroll", onScroll)
    }
  }, [open])

  const item = (icon: typeof Add01Icon, label: string, run: () => void) => (
    <button type="button" role="menuitem" onClick={run} {...stylex.props(styles.actionItem)}>
      <HugeiconsIcon icon={icon} size={16} strokeWidth={1.6} />
      <span {...stylex.props(styles.actionLabel)}>{label}</span>
    </button>
  )

  return (
    <>
      <button
        ref={newButton}
        type="button"
        onClick={() => toggle("new", newButton.current)}
        aria-expanded={open && mode === "new"}
        aria-label="New folder"
        data-tip="New folder"
        {...stylex.props(styles.newButton, open && mode === "new" && styles.moreButtonOn)}
      >
        <HugeiconsIcon icon={FolderAddIcon} size={16} strokeWidth={1.7} />
        <span {...stylex.props(styles.newLabel)}>New folder</span>
      </button>
      <button
        ref={button}
        type="button"
        onClick={() => toggle("list", button.current)}
        aria-haspopup="menu"
        aria-expanded={open && mode !== "new"}
        aria-label="Folder actions"
        data-tip="Folder actions"
        {...stylex.props(styles.moreButton, open && mode !== "new" && styles.moreButtonOn)}
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} size={18} strokeWidth={1.8} />
      </button>
      {open ? (
        <div ref={panel} role="menu" aria-label="Folder actions" {...stylex.props(styles.actions, styles.at(at.top, at.left))}>
          {mode === "new" || mode === "rename" ? (
            <div {...stylex.props(styles.actionField)}>
              <p {...stylex.props(styles.actionHead)}>{mode === "new" ? "New folder" : `Rename ${folder?.name}`}</p>
              <NameField
                initial={mode === "rename" ? folder?.name : ""}
                label={mode === "new" ? "New folder name" : "Folder name"}
                onDone={(name) => {
                  close()
                  if (!name) return
                  if (mode === "new") {
                    const had = folders.find((f) => f.name.toLowerCase() === name.toLowerCase())
                    setView(create(name))
                    toast(had ? `Opened ${had.name}, which you already had` : `Made ${name}. Use the folder button on a part to add it.`)
                  } else if (folder && !rename(folder.id, name)) toast(`You already have a folder called ${name}`, "error")
                }}
              />
            </div>
          ) : mode === "clear" ? (
            <div {...stylex.props(styles.actionField)}>
              <p {...stylex.props(styles.actionHead)}>Remove all {ids.length} saved parts? They come out of every folder too.</p>
              <div {...stylex.props(styles.confirmRow)}>
                <button
                  type="button"
                  onClick={() => {
                    clear()
                    close()
                    toast("Cleared your collection")
                  }}
                  {...stylex.props(styles.confirmYes)}
                >
                  Remove all
                </button>
                <button type="button" onClick={() => setMode("list")} {...stylex.props(styles.confirmNo)}>
                  Keep them
                </button>
              </div>
            </div>
          ) : (
            <>
              {folder ? (
                <>
                  {item(PencilEdit01Icon, `Rename ${folder.name}`, () => setMode("rename"))}
                  {item(Delete02Icon, `Delete ${folder.name}`, () => {
                    const gone = folder
                    remove(gone.id)
                    setView("all")
                    close()
                    toast(`Deleted ${gone.name}. Its parts are still saved.`, "done", { label: "Undo", run: () => restore([gone]) })
                  })}
                </>
              ) : null}
              {empties.length
                ? item(FolderRemoveIcon, `Remove ${empties.length} empty ${empties.length === 1 ? "folder" : "folders"}`, () => {
                    const gone = empties
                    removeMany(gone.map((f) => f.id))
                    if (gone.some((f) => f.id === view)) setView("all")
                    close()
                    toast(`Removed ${gone.length} empty ${gone.length === 1 ? "folder" : "folders"}`, "done", { label: "Undo", run: () => restore(gone) })
                  })
                : null}
              <span aria-hidden {...stylex.props(styles.actionRule)} />
              {item(Cancel01Icon, "Clear all saved", () => setMode("clear"))}
            </>
          )}
        </div>
      ) : null}
    </>
  )
}

/**
 * The Saved page, laid out like the component pages: one pinned row that holds every control (the
 * folder you're in, what you can do to it, how many parts, Copy), then the parts as full tiles.
 * Everything lives in this browser, so it renders after the page loads.
 */
export function SavedView({ rail, tiles }: { rail: ReactNode; tiles: { id: string; name: string; node: ReactNode }[] }) {
  const { ids } = useCollection()
  const { folders: stored } = useFolders()
  // Latest used first, so the folder you just made or filled is the one in reach.
  const folders = byRecent(stored)
  const [view, setView] = useState("all")
  const [ready, setReady] = useState(false)
  useEffect(() => setReady(true), [])

  const folder = folders.find((f) => f.id === view)
  const shown = folder ? folder.ids.filter((id) => ids.includes(id)) : ids
  const byId = new Map(tiles.map((t) => [t.id, t.node]))
  const names = new Map(tiles.map((t) => [t.id, t.name]))
  // Newest first, as a saved list is read.
  const list = [...shown].reverse().filter((id) => byId.has(id))

  if (!ready)
    return (
      <RailLayout rail={rail}>
        <div {...stylex.props(styles.placeholder)} />
      </RailLayout>
    )

  if (ids.length === 0) {
    return (
      <RailLayout rail={rail}>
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
      </RailLayout>
    )
  }

  const command = collectionCommand(shown)

  return (
    <RailLayout
      rail={rail}
      toolbar={
        <>
          <FilterSelect
            label="Folder"
            allLabel="All saved"
            total={ids.length}
            value={folder ? folder.id : "all"}
            onChange={setView}
            keepEmpty
            labelOffPhone
            search={folders.length >= 6 ? `Search ${folders.length} folders` : undefined}
            groups={
              folders.length
                ? [{ label: "Folders", options: folders.map((f) => ({ value: f.id, label: f.name, count: f.ids.filter((id) => ids.includes(id)).length })) }]
                : []
            }
          />
          <FolderActions view={view} setView={setView} />
        </>
      }
      toolbarEnd={
        <>
          <p {...stylex.props(styles.showing)} aria-live="polite">
            {shown.length} {shown.length === 1 ? "part" : "parts"}
          </p>
          {shown.length ? (
            <CopyButton
              text={command}
              label={folder ? "Copy command" : `Copy all ${shown.length}`}
              variant="solid"
              iconOnPhone
              toastMessage={`Copied: ${command.length > 80 ? `${command.slice(0, 77)}…` : command}`}
            />
          ) : null}
        </>
      }
    >
      {folder && list.length === 0 ? (
        <div {...stylex.props(styles.empty)}>
          <p {...stylex.props(styles.emptyTitle)}>Nothing in {folder.name} yet</p>
          <p {...stylex.props(styles.emptyText)}>Switch to All saved and use the folder button on a part to put it here.</p>
        </div>
      ) : (
        <ul {...stylex.props(styles.grid)}>
          {list.map((id) => (
            <li key={id} {...stylex.props(styles.cell)}>
              {byId.get(id)}
              <FolderMenu id={id} name={names.get(id) ?? id} />
            </li>
          ))}
        </ul>
      )}
    </RailLayout>
  )
}

const styles = stylex.create({
  moreButton: {
    flexShrink: 0,
    display: "inline-grid",
    placeItems: "center",
    width: 32,
    height: 32,
    padding: 0,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    cursor: "pointer",
  },
  newButton: {
    flexShrink: 0,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    height: 32,
    minWidth: 32,
    paddingInline: { default: 12, [PHONE]: 0 },
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: "nowrap",
    cursor: "pointer",
  },
  // Phones keep the icon; the tooltip and the field's own heading name it.
  newLabel: { display: { default: "inline", [PHONE]: "none" } },
  moreButtonOn: { backgroundColor: { default: "var(--k-tint)", ":hover": "var(--k-tint)" } },
  actions: {
    position: "fixed",
    zIndex: 30,
    width: 280,
    display: "flex",
    flexDirection: "column",
    padding: 6,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 16,
    backgroundColor: "var(--k-canvas)",
  },
  at: (top: number, left: number) => ({ top, left }),
  actionItem: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    minHeight: 38,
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
  actionLabel: { flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  actionRule: { height: 1, marginBlock: 4, marginInline: 10, backgroundColor: "var(--k-line)" },
  actionField: { display: "flex", flexDirection: "column", gap: 10, padding: 8 },
  actionHead: { margin: 0, fontSize: 13, lineHeight: "18px", color: "var(--k-muted)" },
  confirmRow: { display: "flex", gap: 6 },
  confirmYes: {
    height: 32,
    paddingInline: 14,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: "var(--k-text)",
    color: "var(--k-canvas)",
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
  },
  confirmNo: {
    height: 32,
    paddingInline: 14,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 13,
    cursor: "pointer",
  },
  placeholder: { minHeight: 400 },
  // Folder cards wrap into rows, as many to a row as fit.
  // Two rows (112px cards, 12px gap) until the visitor asks for all.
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
  // Phones read the count off the Folder pill and keep the row short enough for Copy.
  showing: { display: { default: "block", [PHONE]: "none" }, margin: 0, fontSize: 13, color: "var(--k-muted)", whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" },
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
    zIndex: 4,
    width: 260,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line-strong)",
    borderRadius: 15,
    backgroundColor: "var(--k-canvas)",
  },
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
