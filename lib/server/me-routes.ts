import "server-only"
import { z } from "zod"

/** Saved ids look like "sidebar/pickup". */
const id = z.string().min(3).max(120).regex(/^[a-z0-9-]+\/[a-z0-9-]+$/)
export const collectionSchema = z.array(id).max(2000)
export const foldersSchema = z
  .array(z.object({ id: z.string().min(1).max(40), name: z.string().trim().min(1).max(80), ids: z.array(id).max(2000), used: z.number().optional() }))
  .max(200)

export const prefsSchema = z
  .object({
    theme: z.enum(["light", "dark", "system"]),
    sounds: z.boolean(),
    clickSounds: z.boolean(),
    notifySound: z.boolean(),
    notifications: z.boolean(),
  })
  .partial()

/** What a page may write to the log by itself; the rest is written by the server where it happens. */
export const clientActivity = z.object({
  kind: z.enum(["viewed", "searched", "image-searched", "requested", "copied", "saved", "unsaved", "folder"]),
  detail: z.record(z.string(), z.union([z.string().max(200), z.number(), z.boolean()])).default({}),
})
