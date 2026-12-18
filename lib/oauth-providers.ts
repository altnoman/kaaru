// The services people can sign in with, in the order the buttons show. Safe for the browser: names
// and ids only. Server-side details live in lib/server/oauth.ts.

export const OAUTH = ["google", "github", "microsoft-entra-id", "linkedin", "facebook", "twitter", "discord", "gitlab"] as const
export type OAuthId = (typeof OAUTH)[number]

export const OAUTH_NAME: Record<OAuthId, string> = {
  google: "Google",
  github: "GitHub",
  "microsoft-entra-id": "Microsoft",
  linkedin: "LinkedIn",
  facebook: "Facebook",
  twitter: "X",
  discord: "Discord",
  gitlab: "GitLab",
}

export const isOAuth = (p: unknown): p is OAuthId => typeof p === "string" && (OAUTH as readonly string[]).includes(p)
