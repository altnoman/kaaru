// Kaaru's service worker: only for update notifications. It caches nothing, so the site
// always loads fresh.

self.addEventListener("install", () => self.skipWaiting())
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()))

self.addEventListener("push", (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = { title: "Kaaru", body: event.data ? event.data.text() : "" }
  }
  const title = data.title || "Kaaru"
  const url = data.url || "/"
  event.waitUntil(
    (async () => {
      await self.registration.showNotification(title, {
        body: data.body || "",
        icon: "/brand/kaaru-icon-512.png",
        tag: data.tag || "kaaru-update",
        data: { url },
      })
      // Open Kaaru tabs play the chime (a service worker can't play sound itself).
      const tabs = await self.clients.matchAll({ type: "window", includeUncontrolled: true })
      for (const tab of tabs) tab.postMessage({ type: "kaaru-push", title, url })
    })(),
  )
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  const url = new URL((event.notification.data && event.notification.data.url) || "/", self.location.origin).href
  event.waitUntil(
    (async () => {
      const tabs = await self.clients.matchAll({ type: "window", includeUncontrolled: true })
      for (const tab of tabs) {
        if (new URL(tab.url).origin === self.location.origin && "focus" in tab) {
          await tab.focus()
          if ("navigate" in tab) await tab.navigate(url)
          return
        }
      }
      await self.clients.openWindow(url)
    })(),
  )
})
