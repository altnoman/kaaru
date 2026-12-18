import "server-only"
import { createClient, type Client, type InValue } from "@libsql/client"

// One Turso client per server process.
const g = globalThis as unknown as { kaaruDb?: Client }
export const db: Client =
  g.kaaruDb ??
  (g.kaaruDb = createClient({
    url: process.env.TURSO_DATABASE_URL ?? "file:.cache/local.db",
    authToken: process.env.TURSO_AUTH_TOKEN,
  }))

export type Row = Record<string, unknown>

export async function one<T = Row>(sql: string, args: InValue[] = []): Promise<T | null> {
  const r = await db.execute({ sql, args })
  return (r.rows[0] as unknown as T) ?? null
}

export async function all<T = Row>(sql: string, args: InValue[] = []): Promise<T[]> {
  const r = await db.execute({ sql, args })
  return r.rows as unknown as T[]
}

export async function run(sql: string, args: InValue[] = []) {
  return db.execute({ sql, args })
}

export const now = () => Date.now()
