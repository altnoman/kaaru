import { currentUser } from "@/lib/server/session"
import { updateUser } from "@/lib/server/users"
import { collectionSchema, foldersSchema } from "@/lib/server/me-routes"
import { z } from "zod"

export const dynamic = "force-dynamic"
const NO_STORE = { "Cache-Control": "private, no-store" }

const parse = (s: string) => {
  try {
    return JSON.parse(s)
  } catch {
    return []
  }
}

/** The saved parts and folders kept with the account. */
export async function GET() {
  const u = await currentUser()
  if (!u) return Response.json({ error: "Sign in first." }, { status: 401, headers: NO_STORE })
  return Response.json({ collection: parse(u.collection), folders: parse(u.folders) }, { headers: NO_STORE })
}

const body = z.object({ collection: collectionSchema, folders: foldersSchema })

export async function PUT(req: Request) {
  const u = await currentUser()
  if (!u) return Response.json({ error: "Sign in first." }, { status: 401, headers: NO_STORE })
  const v = body.safeParse(await req.json().catch(() => null))
  if (!v.success) return Response.json({ error: "That isn't a saved list." }, { status: 400, headers: NO_STORE })
  await updateUser(u.id, { collection: JSON.stringify(v.data.collection), folders: JSON.stringify(v.data.folders) })
  return Response.json({ ok: true }, { headers: NO_STORE })
}
