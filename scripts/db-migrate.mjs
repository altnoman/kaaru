// Creates Kaaru's account tables in Turso (db/schema.sql). Safe to run again.
//   node --env-file=.env.local scripts/db-migrate.mjs
import { readFileSync } from "node:fs"
import { createClient } from "@libsql/client"

const url = process.env.TURSO_DATABASE_URL
if (!url) throw new Error("TURSO_DATABASE_URL is not set")
const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN })
const sql = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8")
await db.executeMultiple(sql)

// Columns added after the first release: SQLite can't add a UNIQUE column, so a unique index stands in.
const ADDED = [
  ["users", "google_id", "TEXT", "CREATE UNIQUE INDEX IF NOT EXISTS users_google_id ON users(google_id)"],
  ["users", "google_email", "TEXT", null],
]
for (const [table, column, type, index] of ADDED) {
  const cols = (await db.execute(`PRAGMA table_info(${table})`)).rows.map((r) => r.name)
  if (!cols.includes(column)) {
    await db.execute(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`)
    console.log(`added ${table}.${column}`)
  }
  if (index) await db.execute(index)
}
const { rows } = await db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
console.log("tables:", rows.map((r) => r.name).join(", "))
