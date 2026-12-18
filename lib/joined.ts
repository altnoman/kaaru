/** "December 18, 2026": the day an account was made. In UTC, so every page and viewer sees the same day. */
export const joinedDate = (t: number | string) =>
  new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(new Date(t))
