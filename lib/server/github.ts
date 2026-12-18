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
      pull_request?: { merged_at: string | null }
    }[]
    return items.map((i) => ({
      number: i.number,
      title: i.title,
      url: i.html_url,
      kind: i.pull_request ? "submission" : "request",
      state: i.pull_request?.merged_at ? "merged" : i.state,
      createdAt: i.created_at,
    }))
  } catch {
    return null
  }
}
