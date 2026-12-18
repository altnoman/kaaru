"use client"

import { useSyncExternalStore } from "react"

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
export type Folder = { id: string; name: string; ids: string[] }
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
          .map((f) => ({ id: f.id, name: f.name, ids: f.ids.filter((x: unknown): x is string => typeof x === "string") }))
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

export function useFolders() {
  const folders = useSyncExternalStore(subscribeFolders, readFolders, () => NO_FOLDERS)
  return {
    folders,
    /** Makes a folder, with `first` in it when given; returns its id. */
    create: (name: string, first?: string) => {
      const id = `f${Date.now().toString(36)}`
      writeFolders([...readFolders(), { id, name: name.trim() || "Untitled", ids: first ? [first] : [] }])
      return id
    },
    rename: (id: string, name: string) =>
      writeFolders(readFolders().map((f) => (f.id === id ? { ...f, name: name.trim() || f.name } : f))),
    remove: (id: string) => writeFolders(readFolders().filter((f) => f.id !== id)),
    toggleIn: (folderId: string, item: string) =>
      writeFolders(
        readFolders().map((f) =>
          f.id !== folderId ? f : { ...f, ids: f.ids.includes(item) ? f.ids.filter((x) => x !== item) : [...f.ids, item] },
        ),
      ),
  }
}

/** Opens the Saved sheet from anywhere; with `pick`, straight at that part's folder choice. */
export const OPEN_COLLECTION = "kaaru:open-collection"
export function openCollection(pick?: string) {
  window.dispatchEvent(new CustomEvent(OPEN_COLLECTION, { detail: { pick } }))
}

export const collectionCommand = (ids: string[]) => `npx kaaru add ${ids.join(" ")}`
