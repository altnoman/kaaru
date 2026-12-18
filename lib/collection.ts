"use client"

import { useSyncExternalStore } from "react"

import { track } from "./account"

// The visitor's own set of saved components, kept in this browser only (no account).
const KEY = "kaaru-collection"
const EMPTY: string[] = []
const listeners = new Set<() => void>()
let cache: string[] | null = null

function read(): string[] {
  if (cache) return cache
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]")
    cache = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []
  } catch {
    cache = []
  }
  return cache
}

function write(next: string[]) {
  cache = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {}
  for (const l of listeners) l()
}

function subscribe(l: () => void) {
  listeners.add(l)
  // Another tab changed the collection.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return
    cache = null
    l()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(l)
    window.removeEventListener("storage", onStorage)
  }
}

export function useCollection() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY)
  // Taking a part out of the collection takes it out of every folder too.
  const drop = (gone: (id: string) => boolean) => {
    const f = readFolders()
    if (f.some((x) => x.ids.some(gone))) writeFolders(f.map((x) => ({ ...x, ids: x.ids.filter((id) => !gone(id)) })))
  }
  return {
    ids,
    has: (id: string) => ids.includes(id),
    toggle: (id: string) => {
      if (ids.includes(id)) {
        write(ids.filter((x) => x !== id))
        drop((x) => x === id)
      } else write([...ids, id])
    },
    remove: (id: string) => {
      write(ids.filter((x) => x !== id))
      drop((x) => x === id)
    },
    clear: () => {
      write([])
      drop(() => true)
    },
  }
}

// Folders group saved parts by project. A part can sit in several folders; every one stays in
// the collection itself, so "All saved" always has everything.
/** `used` is when the folder was last made, renamed or changed; lists show the latest first. */
export type Folder = { id: string; name: string; ids: string[]; used?: number }
const FOLDERS_KEY = "kaaru-folders"
const NO_FOLDERS: Folder[] = []
const folderListeners = new Set<() => void>()
let folderCache: Folder[] | null = null

function readFolders(): Folder[] {
  if (folderCache) return folderCache
  try {
    const v = JSON.parse(localStorage.getItem(FOLDERS_KEY) ?? "[]")
    folderCache = Array.isArray(v)
      ? v
          .filter((f) => f && typeof f.id === "string" && typeof f.name === "string" && Array.isArray(f.ids))
          .map((f) => ({
            id: f.id,
            name: f.name,
            ids: f.ids.filter((x: unknown): x is string => typeof x === "string"),
            used: typeof f.used === "number" ? f.used : 0,
          }))
      : []
  } catch {
    folderCache = []
  }
  return folderCache
}

function writeFolders(next: Folder[]) {
  folderCache = next
  try {
    localStorage.setItem(FOLDERS_KEY, JSON.stringify(next))
  } catch {}
  for (const l of folderListeners) l()
}

function subscribeFolders(l: () => void) {
  folderListeners.add(l)
  const onStorage = (e: StorageEvent) => {
    if (e.key !== FOLDERS_KEY) return
    folderCache = null
    l()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    folderListeners.delete(l)
    window.removeEventListener("storage", onStorage)
  }
}

const sameName = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase()

/** Latest used first; folders from before `used` existed keep their made order, oldest last. */
export function byRecent(folders: Folder[]) {
  return folders
    .map((f, i) => ({ f, i }))
    .sort((a, b) => (b.f.used ?? 0) - (a.f.used ?? 0) || b.i - a.i)
    .map(({ f }) => f)
}

/** Folders whose name contains the query, ignoring case. */
export function matchFolders(folders: Folder[], query: string) {
  const q = query.trim().toLowerCase()
  return q ? folders.filter((f) => f.name.toLowerCase().includes(q)) : folders
}

export function useFolders() {
  const folders = useSyncExternalStore(subscribeFolders, readFolders, () => NO_FOLDERS)
  const touch = (id: string, change: (f: Folder) => Folder) =>
    writeFolders(readFolders().map((f) => (f.id === id ? { ...change(f), used: Date.now() } : f)))
  return {
    folders,
    /** The folder with this name (any case), if there is one. */
    find: (name: string) => readFolders().find((f) => sameName(f.name, name)),
    /**
     * Makes a folder, with `first` in it when given, and returns its id. A name that is already
     * taken opens that folder instead of making a twin, and `first` goes into it.
     */
    create: (name: string, first?: string) => {
      const taken = readFolders().find((f) => sameName(f.name, name))
      if (taken) {
        touch(taken.id, (f) => (first && !f.ids.includes(first) ? { ...f, ids: [...f.ids, first] } : f))
        return taken.id
      }
      const id = `f${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
      track("folder", { action: "Made", name: name.trim() || "Untitled" })
      writeFolders([...readFolders(), { id, name: name.trim() || "Untitled", ids: first ? [first] : [], used: Date.now() }])
      return id
    },
    /** Renames a folder; false when another folder already has that name. */
    rename: (id: string, name: string) => {
      const n = name.trim()
      if (!n) return true
      if (readFolders().some((f) => f.id !== id && sameName(f.name, n))) return false
      touch(id, (f) => ({ ...f, name: n }))
      track("folder", { action: "Renamed", name: n })
      return true
    },
    remove: (id: string) => {
      track("folder", { action: "Deleted", name: readFolders().find((f) => f.id === id)?.name ?? "" })
      writeFolders(readFolders().filter((f) => f.id !== id))
    },
    /** Removes several folders at once, as for clearing out the empty ones. */
    removeMany: (ids: string[]) => writeFolders(readFolders().filter((f) => !ids.includes(f.id))),
    /** Puts back folders that were just removed, for Undo. */
    restore: (back: Folder[]) => {
      const have = new Set(readFolders().map((f) => f.id))
      writeFolders([...readFolders(), ...back.filter((f) => !have.has(f.id))])
    },
    toggleIn: (folderId: string, item: string) =>
      touch(folderId, (f) => ({ ...f, ids: f.ids.includes(item) ? f.ids.filter((x) => x !== item) : [...f.ids, item] })),
  }
}

/** Opens the Saved sheet from anywhere; with `pick`, straight at that part's folder choice. */
export const OPEN_COLLECTION = "kaaru:open-collection"
export function openCollection(pick?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_COLLECTION, { detail: { pick } }))
}

export const collectionCommand = (ids: string[]) => `npx kaaru add ${ids.join(" ")}`

// Account sync (components/account/account-sync.tsx): the account holds the truth once signed in;
// this browser keeps a copy so pages draw saved state at once.
export function readSaved() {
  return { collection: read(), folders: readFolders() }
}

/** Replaces this browser's copy, as when the account's saved list arrives. */
export function replaceSaved(next: { collection: string[]; folders: Folder[] }) {
  write(next.collection)
  writeFolders(next.folders)
}

/** Calls `fn` after any change to the saved list or the folders, in this tab. */
export function onSavedChange(fn: () => void) {
  listeners.add(fn)
  folderListeners.add(fn)
  return () => {
    listeners.delete(fn)
    folderListeners.delete(fn)
  }
}

/** Two saved lists as one: every part from both, folders joined by name. */
export function mergeSaved(a: { collection: string[]; folders: Folder[] }, b: { collection: string[]; folders: Folder[] }) {
  const collection = [...new Set([...a.collection, ...b.collection])]
  const folders = [...a.folders]
  for (const f of b.folders) {
    const same = folders.findIndex((x) => sameName(x.name, f.name))
    if (same === -1) folders.push(f)
    else folders[same] = { ...folders[same], ids: [...new Set([...folders[same].ids, ...f.ids])], used: Math.max(folders[same].used ?? 0, f.used ?? 0) }
  }
  return { collection, folders }
}
