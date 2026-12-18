import "server-only"
import { now, one, run } from "./db"

const WINDOW = 15 * 60 * 1000
const LIMIT = 8

/** True when this key (an identifier or an address) has failed too often lately. */
export async function locked(key: string) {
  const r = await one<{ n: number }>("SELECT COUNT(*) AS n FROM attempts WHERE key = ? AND at > ?", [key, now() - WINDOW])
  return Number(r?.n ?? 0) >= LIMIT
}

export async function failed(key: string) {
  // Anything older than the window is no longer needed, for anyone.
  await run("DELETE FROM attempts WHERE at < ?", [now() - WINDOW])
  await run("INSERT INTO attempts (key, at) VALUES (?, ?)", [key, now()])
}

export const cleared = (key: string) => run("DELETE FROM attempts WHERE key = ?", [key])

export const LOCKED_MESSAGE = "Too many tries. Wait 15 minutes and try again."
