import { clearActivity, log, recent } from "@/lib/server/activity"
import { clientActivity } from "@/lib/server/me-routes"
import { currentUser } from "@/lib/server/session"
import { z } from "zod"

export const dynamic = "force-dynamic"
const NO_STORE = { "Cache-Control": "private, no-store" }

/** The account's activity, newest first, 50 at a time; `before` pages back. */
export async function GET(req: Request) {
  const u = await currentUser()
  if (!u) return Response.json({ error: "Sign in first." }, { status: 401, headers: NO_STORE })
  const before = Number(new URL(req.url).searchParams.get("before")) || undefined
  const items = await recent(u.id, { before })
  return Response.json({ items, more: items.length === 50 }, { headers: NO_STORE })
}

/** Pages write what people do in them (a view, a search, a copy); a few at a time. */
export async function POST(req: Request) {
  const u = await currentUser()
  if (!u) return new Response(null, { status: 204 })
  const v = z.array(clientActivity).max(20).safeParse(await req.json().catch(() => null))
  if (!v.success) return Response.json({ error: "Unknown activity." }, { status: 400 })
  for (const a of v.data) await log(u.id, a.kind, a.detail)
  return new Response(null, { status: 204 })
}

export async function DELETE() {
  const u = await currentUser()
  if (!u) return Response.json({ error: "Sign in first." }, { status: 401 })
  await clearActivity(u.id)
  return new Response(null, { status: 204 })
}
