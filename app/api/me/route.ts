import { currentUser } from "@/lib/server/session"
import { toMe } from "@/lib/server/users"

export const dynamic = "force-dynamic"

/** The signed-in person's account, or null. Pages stay static and ask for this after they load. */
export async function GET() {
  const u = await currentUser()
  return Response.json(u ? await toMe(u) : null, { headers: { "Cache-Control": "private, no-store" } })
}
