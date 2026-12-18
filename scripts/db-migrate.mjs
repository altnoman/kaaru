// Creates Kaaru's account tables in Turso (db/schema.sql). Safe to run again.
//   node --env-file=.env.local scripts/db-migrate.mjs
import { readFileSync } from "node:fs"
import { createClient } from "@libsql/client"

const url = process.env.TURSO_DATABASE_URL
if (!url) throw new Error("TURSO_DATABASE_URL is not set")
const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN })
const sql = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8")
await db.executeMultiple(sql)
const { rows } = await db.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
console.log("tables:", rows.map((r) => r.name).join(", "))
