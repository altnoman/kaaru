import "server-only"
import * as webpush from "web-push"

import items from "@/lib/announce.generated.json"
import { all, now, run } from "./db"

type Item = { id: string; title: string; body: string; url: string }
type Sub = { endpoint: string; p256dh: string; auth: string }

/**
 * Sends each changelog entry's notification once. Called when a production server starts, so it
 * runs once the new deploy is live. The insert decides who sends: of many starting servers, only
 * the one whose row went in announces it.
 */
export async function announce() {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const priv = process.env.VAPID_PRIVATE_KEY
  if (!pub || !priv) return
  webpush.setVapidDetails(process.env.VAPID_SUBJECT ?? "https://kaaru.rakibulism.space", pub, priv)
  for (const item of items as Item[]) {
    const r = await run("INSERT OR IGNORE INTO announcements (id, title, body, url, created_at) VALUES (?, ?, ?, ?, ?)", [item.id, item.title, item.body, item.url, now()])
    if (!r.rowsAffected) continue
    await send(item)
  }
}

async function send(item: Item) {
  const subs = await all<Sub>("SELECT endpoint, p256dh, auth FROM push_subscriptions")
  const payload = JSON.stringify({ title: item.title, body: item.body, url: item.url, tag: item.id })
  // A few at a time, so a long list doesn't open hundreds of connections at once.
  for (let i = 0; i < subs.length; i += 20) {
    await Promise.all(
      subs.slice(i, i + 20).map((s) =>
        webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 60 * 60 * 24 * 3, urgency: "low" }).catch(async (e: { statusCode?: number }) => {
          // Gone or unknown: the browser dropped this subscription, so we do too.
          if (e.statusCode === 404 || e.statusCode === 410) await run("DELETE FROM push_subscriptions WHERE endpoint = ?", [s.endpoint])
        }),
      ),
    )
  }
}
