import "server-only"

const REPO = "rakibulism/kaaru"

export type Contribution = {
  number: number
  title: string
  url: string
  state: "open" | "closed" | "merged"
  kind: "request" | "submission"
  createdAt: string
}

/**
 * A component request: the request form labels it, and requests opened before the form start with
 * "Component request:". Bug reports and other issues aren't requests.
 */
const isRequest = (i: { title: string; labels?: { name?: string }[] }) =>
  i.labels?.some((l) => l.name === "request") || /^component request:/i.test(i.title)

/**
 * Issues (requests) and pull requests (submissions) this GitHub user opened on Kaaru's repo.
 * Uses the OAuth app's id and secret for the higher rate limit; cached for ten minutes.
 */
export async function contributions(login: string): Promise<Contribution[] | null> {
  const headers: Record<string, string> = { Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "User-Agent": "kaaru-catalog" }
  const id = process.env.GITHUB_CLIENT_ID
  const secret = process.env.GITHUB_CLIENT_SECRET
  if (id && secret) headers.Authorization = `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO}/issues?creator=${encodeURIComponent(login)}&state=all&per_page=100&sort=created`, {
      headers,
      next: { revalidate: 600, tags: [`gh-${login.toLowerCase()}`] },
    })
    if (!r.ok) return null
    const items = (await r.json()) as {
      number: number
      title: string
      html_url: string
      state: "open" | "closed"
      created_at: string
      labels?: { name?: string }[]
      pull_request?: { merged_at: string | null }
    }[]
    const out: Contribution[] = []
    for (const i of items) {
      if (i.pull_request) {
        const merged = !!i.pull_request.merged_at
        // A pull request closed without merging never became part of Kaaru.
        if (!merged && i.state === "closed") continue
        out.push({ number: i.number, title: i.title, url: i.html_url, kind: "submission", state: merged ? "merged" : "open", createdAt: i.created_at })
      } else if (isRequest(i)) {
        out.push({ number: i.number, title: i.title, url: i.html_url, kind: "request", state: i.state, createdAt: i.created_at })
      }
    }
    // Merged work first, then open; newest first within each.
    const rank = { merged: 0, open: 1, closed: 2 } as const
    return out.sort((a, b) => rank[a.state] - rank[b.state] || b.createdAt.localeCompare(a.createdAt))
  } catch {
    return null
  }
}
