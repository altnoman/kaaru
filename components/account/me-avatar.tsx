"use client"

import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { UserIcon } from "@hugeicons/core-free-icons"

import type { Me } from "@/lib/account"

/** The signed-in person's avatar. Until the avatar engine lands, a quiet person mark. */
export function MeAvatar({ me, size = 28 }: { me: Me; size?: number }) {
  void me
  return (
    <span aria-hidden {...stylex.props(styles.dot)} style={{ width: size, height: size }}>
      <HugeiconsIcon icon={UserIcon} size={Math.round(size * 0.6)} strokeWidth={1.6} />
    </span>
  )
}

const styles = stylex.create({
  dot: { display: "inline-grid", placeItems: "center", borderRadius: 999, backgroundColor: "var(--k-tint)", color: "var(--k-text)", flexShrink: 0 },
})
