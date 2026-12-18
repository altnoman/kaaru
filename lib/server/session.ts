import "server-only"
import { auth } from "@/auth"
import { sign } from "./secrets"
import { getUser } from "./users"

/** The signed-in person's account row, or null (signed out, or the account is gone). */
export async function currentUser() {
  const s = await auth()
  const id = s?.user?.id
  return id ? getUser(id) : null
}

/** A one-minute pass to sign straight in after sign-up or a password reset. */
export const ticketFor = (uid: string) => sign({ uid }, 60 * 1000, "ticket")
