import "server-only"
import { z } from "zod"

export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string; field?: string }

export const nameField = z.string().trim().min(1, "Add your first name.").max(60, "Keep it under 60 characters.")
export const lastNameField = z.string().trim().min(1, "Add your last name.").max(60, "Keep it under 60 characters.")
export const passwordField = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(128, "Keep it under 128 characters.")
  .refine((p) => new Set(p).size >= 4, "Use a mix of characters.")

/** The first problem in a zod result, as a Result error. */
export function problem(e: z.ZodError): { ok: false; error: string; field?: string } {
  const i = e.issues[0]
  return { ok: false, error: i?.message ?? "Check the form.", field: i?.path[0] ? String(i.path[0]) : undefined }
}
