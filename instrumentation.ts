// Runs once when a server starts. In production it sends the notifications for new changelog
// entries (lib/server/announce.ts); each is sent once however many servers start.
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return
  if (process.env.VERCEL_ENV !== "production" && process.env.KAARU_ANNOUNCE !== "1") return
  const { announce } = await import("./lib/server/announce")
  // Bounded, so a slow push service never holds up the server.
  await Promise.race([announce().catch((e) => console.error("announce failed", e)), new Promise((r) => setTimeout(r, 8000))])
}
