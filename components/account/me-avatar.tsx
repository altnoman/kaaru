"use client"

import { useMemo } from "react"

import { Avatar } from "@/components/avatar"
import { normalizeAvatar } from "@/lib/avatar"
import type { Me } from "@/lib/account"

/** The signed-in person's avatar from the avatar engine; a seeded one until they make their own. */
export function MeAvatar({ me, size = 28, label }: { me: Pick<Me, "id" | "avatar">; size?: number; label?: string }) {
  const spec = useMemo(() => normalizeAvatar(me.avatar, me.id), [me.avatar, me.id])
  return <Avatar spec={spec} size={size} label={label} shape="circle" />
}
