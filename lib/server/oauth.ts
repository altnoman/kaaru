import "server-only"

import { OAUTH, type OAuthId } from "@/lib/oauth-providers"

/** The env keys each service needs. GitHub kept the names it was first set up with. */
export const OAUTH_ENV: Record<OAuthId, [string, string]> = {
  google: ["AUTH_GOOGLE_ID", "AUTH_GOOGLE_SECRET"],
  github: ["GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET"],
  "microsoft-entra-id": ["AUTH_MICROSOFT_ENTRA_ID_ID", "AUTH_MICROSOFT_ENTRA_ID_SECRET"],
  linkedin: ["AUTH_LINKEDIN_ID", "AUTH_LINKEDIN_SECRET"],
  facebook: ["AUTH_FACEBOOK_ID", "AUTH_FACEBOOK_SECRET"],
  twitter: ["AUTH_TWITTER_ID", "AUTH_TWITTER_SECRET"],
  discord: ["AUTH_DISCORD_ID", "AUTH_DISCORD_SECRET"],
  gitlab: ["AUTH_GITLAB_ID", "AUTH_GITLAB_SECRET"],
}

export const oauthKeys = (p: OAuthId) => ({ clientId: process.env[OAUTH_ENV[p][0]], clientSecret: process.env[OAUTH_ENV[p][1]] })

/** A service shows (button and provider) only once both its keys are set. */
export const oauthReady = (p: OAuthId) => {
  const k = oauthKeys(p)
  return !!(k.clientId && k.clientSecret)
}
export const readyProviders = () => OAUTH.filter(oauthReady)

export type Identity = {
  /** The service's stable id for this person. */
  id: string
  /** Only an email the service says it verified; anything else is dropped. */
  email: string | null
  first: string
  last: string
  /** What the account page shows for the link: a username or an email. */
  label: string | null
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "")
const split = (name: string) => {
  const [first = "", ...rest] = name.split(/\s+/)
  return { first, last: rest.join(" ") }
}

/** Reads who this is from each service's own profile shape. */
export function identity(provider: OAuthId, raw: Record<string, unknown>): Identity {
  const p = provider === "twitter" && raw.data && typeof raw.data === "object" ? (raw.data as Record<string, unknown>) : raw
  const email = (ok: boolean) => (ok ? str(p.email).toLowerCase() || null : null)
  const build = (id: string, name: string, mail: string | null, label: string | null, fallback: string) => {
    const n = split(name || fallback || "Kaaru")
    return { id, email: mail, first: n.first || "Kaaru", last: n.last, label: label || mail }
  }
  switch (provider) {
    case "google": {
      const mail = email(p.email_verified === true)
      const id = str(p.sub)
      if (str(p.given_name)) return { id, email: mail, first: str(p.given_name), last: str(p.family_name), label: mail }
      return build(id, str(p.name), mail, null, mail?.split("@")[0] ?? "")
    }
    case "github":
      return build(str(p.id), str(p.name), email(!!str(p.email)), str(p.login), str(p.login))
    case "microsoft-entra-id":
      // Work and personal Microsoft accounts don't promise a verified email; it labels the link only.
      return { ...build(str(p.sub), str(p.name), null, str(p.email) || str(p.preferred_username), ""), email: null }
    case "linkedin":
      if (str(p.given_name))
        return { id: str(p.sub), email: email(p.email_verified === true || p.email_verified === "true"), first: str(p.given_name), last: str(p.family_name), label: str(p.email) || null }
      return build(str(p.sub), str(p.name), email(p.email_verified === true), str(p.email), "")
    case "facebook":
      return build(str(p.id), str(p.name), null, str(p.email), "")
    case "twitter":
      return build(str(p.id), str(p.name), null, str(p.username) ? `@${str(p.username)}` : null, str(p.username))
    case "discord":
      return build(str(p.id), str(p.global_name) || str(p.username), email(p.verified === true), str(p.username), str(p.username))
    case "gitlab":
      return build(str(p.id), str(p.name), email(!!str(p.confirmed_at)), str(p.username) ? `@${str(p.username)}` : null, str(p.username))
  }
}
