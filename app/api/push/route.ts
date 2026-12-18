import { z } from "zod"

import { log } from "@/lib/server/activity"
import { now, run } from "@/lib/server/db"
import { currentUser } from "@/lib/server/session"

export const dynamic = "force-dynamic"

const subscription = z.object({
  endpoint: z.string().url().max(1000),
  keys: z.object({ p256dh: z.string().min(10).max(200), auth: z.string().min(8).max(100) }),
})

/** Saves this browser's push subscription; tied to the account when someone is signed in. */
export async function POST(req: Request) {
  const v = subscription.safeParse(await req.json().catch(() => null))
  if (!v.success) return Response.json({ error: "That isn't a push subscription." }, { status: 400 })
  const u = await currentUser()
  await run(
    `INSERT INTO push_subscriptions (endpoint, user_id, p256dh, auth, created_at) VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(endpoint) DO UPDATE SET user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth`,
    [v.data.endpoint, u?.id ?? null, v.data.keys.p256dh, v.data.keys.auth, now()],
  )
  if (u) await log(u.id, "notifications", { on: true })
  return new Response(null, { status: 204 })
}

export async function DELETE(req: Request) {
  const v = z.object({ endpoint: z.string().url().max(1000) }).safeParse(await req.json().catch(() => null))
  if (!v.success) return Response.json({ error: "Missing endpoint." }, { status: 400 })
  await run("DELETE FROM push_subscriptions WHERE endpoint = ?", [v.data.endpoint])
  const u = await currentUser()
  if (u) await log(u.id, "notifications", { on: false })
  return new Response(null, { status: 204 })
}
