import "server-only"

import type { OAuthId } from "@/lib/oauth-providers"
import { all, now, one, run } from "./db"

type Row = { provider: OAuthId; subject: string; user_id: string; label: string | null }

/** Which Kaaru account a service's account signs in to. GitHub sits on users; the rest here. */
export async function ownerOf(provider: OAuthId, subject: string) {
  if (provider === "github") return (await one<{ id: string }>("SELECT id FROM users WHERE github_id = ?", [subject]))?.id ?? null
  return (await one<Row>("SELECT user_id FROM identities WHERE provider = ? AND subject = ?", [provider, subject]))?.user_id ?? null
}

/** Joins (or refreshes) a service's account on a Kaaru account. One account per service. */
export async function attach(userId: string, provider: OAuthId, subject: string, label: string | null) {
  if (provider === "github") {
    await run("UPDATE users SET github_id = ?, github_login = ?, updated_at = ? WHERE id = ?", [subject, label, now(), userId])
    return
  }
  await run("DELETE FROM identities WHERE user_id = ? AND provider = ? AND subject != ?", [userId, provider, subject])
  await run(
    `INSERT INTO identities (provider, subject, user_id, label, created_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT (provider, subject) DO UPDATE SET label = excluded.label`,
    [provider, subject, userId, label, now()],
  )
}

export async function detach(userId: string, provider: OAuthId) {
  if (provider === "github") await run("UPDATE users SET github_id = NULL, github_login = NULL, updated_at = ? WHERE id = ?", [now(), userId])
  else await run("DELETE FROM identities WHERE user_id = ? AND provider = ?", [userId, provider])
}

export async function linkedOf(u: { id: string; github_id: string | null; github_login: string | null }) {
  const rows = await all<Row>("SELECT provider, label FROM identities WHERE user_id = ?", [u.id])
  const out: Partial<Record<OAuthId, string>> = {}
  if (u.github_id) out.github = u.github_login ?? ""
  for (const r of rows) out[r.provider] = r.label ?? ""
  return out
}

export const identityCount = async (userId: string) =>
  Number((await one<{ n: number }>("SELECT COUNT(*) AS n FROM identities WHERE user_id = ?", [userId]))?.n ?? 0)
