import "server-only"
import { all, now, run } from "./db"

export type ActivityKind =
  | "signed-up"
  | "signed-in"
  | "signed-out"
  | "sign-in-failed"
  | "password-changed"
  | "password-reset"
  | "passkey-added"
  | "passkey-removed"
  | "authenticator-set"
  | "authenticator-removed"
  | "github-linked"
  | "github-unlinked"
  | "account-linked"
  | "account-unlinked"
  | "profile-changed"
  | "avatar-changed"
  | "settings-changed"
  | "saved"
  | "unsaved"
  | "folder"
  | "viewed"
  | "searched"
  | "image-searched"
  | "requested"
  | "copied"
  | "notifications"

export async function log(userId: string, kind: ActivityKind, detail: Record<string, unknown> = {}) {
  try {
    await run("INSERT INTO activity (user_id, kind, detail, created_at) VALUES (?, ?, ?, ?)", [userId, kind, JSON.stringify(detail), now()])
  } catch {
    // The log never stands in the way of what was being done.
  }
}

export type ActivityItem = { id: number; kind: ActivityKind; detail: Record<string, unknown>; at: number }

export async function recent(userId: string, { before, limit = 50 }: { before?: number; limit?: number } = {}) {
  const rows = await all<{ id: number; kind: ActivityKind; detail: string; created_at: number }>(
    `SELECT id, kind, detail, created_at FROM activity WHERE user_id = ? ${before ? "AND id < ?" : ""} ORDER BY id DESC LIMIT ?`,
    before ? [userId, before, limit] : [userId, limit],
  )
  return rows.map((r) => ({ id: Number(r.id), kind: r.kind, detail: safe(r.detail), at: Number(r.created_at) }))
}

const safe = (s: string) => {
  try {
    return JSON.parse(s) as Record<string, unknown>
  } catch {
    return {}
  }
}

export const clearActivity = (userId: string) => run("DELETE FROM activity WHERE user_id = ?", [userId])
