import { log } from "@/lib/server/activity"
import { prefsSchema } from "@/lib/server/me-routes"
import { currentUser } from "@/lib/server/session"
import { updateUser, type Prefs } from "@/lib/server/users"

export const dynamic = "force-dynamic"

/** Changes some preferences; the rest stay as they were. */
export async function PATCH(req: Request) {
  const u = await currentUser()
  if (!u) return Response.json({ error: "Sign in first." }, { status: 401 })
  const v = prefsSchema.safeParse(await req.json().catch(() => null))
  if (!v.success) return Response.json({ error: "Unknown setting." }, { status: 400 })
  let prefs: Prefs = {}
  try {
    prefs = JSON.parse(u.prefs) as Prefs
  } catch {}
  const next = { ...prefs, ...v.data }
  await updateUser(u.id, { prefs: JSON.stringify(next) })
  await log(u.id, "settings-changed", v.data)
  return Response.json({ ok: true, prefs: next })
}
