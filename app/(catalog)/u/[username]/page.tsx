import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { PublicProfile } from "@/components/account/public-profile"
import { normalizeAvatar } from "@/lib/avatar"
import { one } from "@/lib/server/db"
import { contributions } from "@/lib/server/github"
import type { UserRow } from "@/lib/server/users"

type Params = { params: Promise<{ username: string }> }

async function profile(username: string) {
  const name = decodeURIComponent(username).toLowerCase()
  return one<UserRow>("SELECT * FROM users WHERE username = ? AND is_public = 1", [name])
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const u = await profile((await params).username)
  if (!u) return { title: "Profile not found", robots: { index: false } }
  return { title: `${u.first_name} ${u.last_name}`.trim(), description: `@${u.username} on Kaaru`, robots: { index: false } }
}

export default async function ProfilePage({ params }: Params) {
  const u = await profile((await params).username)
  // Private and missing look the same, so a private profile's existence doesn't leak.
  if (!u) notFound()
  const items = u.github_login ? await contributions(u.github_login) : []
  return (
    <PublicProfile
      name={`${u.first_name} ${u.last_name}`.trim()}
      username={u.username!}
      avatar={normalizeAvatar(u.avatar ? JSON.parse(u.avatar) : null, u.id)}
      joined={u.created_at}
      github={u.github_login}
      items={items}
    />
  )
}
