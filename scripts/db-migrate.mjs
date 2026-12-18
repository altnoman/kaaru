// Creates Kaaru's account tables in Turso (db/schema.sql). Safe to run again.
//   node --env-file=.env.local scripts/db-migrate.mjs
import { readFileSync } from "node:fs"
import { createClient } from "@libsql/client"

const url = process.env.TURSO_DATABASE_URL
if (!url) throw new Error("TURSO_DATABASE_URL is not set")
const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN })
const sql = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8")
await db.executeMultiple(sql)

// Google briefly had its own columns on users; linked accounts now live in identities. Moves any
// that exist, then drops the columns.
const cols = (await db.execute("PRAGMA table_info(users)")).rows.map((r) => r.name)
if (cols.includes("google_id")) {
  await db.execute(
    "INSERT OR IGNORE INTO identities (provider, subject, user_id, label, created_at) SELECT 'google', google_id, id, google_email, updated_at FROM users WHERE google_id IS NOT NULL",
  )
  await db.execute("DROP INDEX IF EXISTS users_google_id")
  await db.execute("ALTER TABLE users DROP COLUMN google_id")
  if (cols.includes("google_email")) await db.execute("ALTER TABLE users DROP COLUMN google_email")
  console.log("moved users.google_* into identities")
}
const { rows } = await db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
console.log("tables:", rows.map((r) => r.name).join(", "))
