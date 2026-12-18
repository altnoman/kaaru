/**
 * Every runway variant takes these props: a prepaid balance projected day by day at the current burn,
 * with the auto top-up and low-balance levels drawn on the picture and both rules written under it.
 */
export type RunwayProps = {
  title: string
  subtitle: string
  /** ISO 4217 code every amount is in, e.g. "EUR". */
  currency: string
  /** Balance now, in currency units. */
  balance: number
  /** Average spend a day: the rate the projection burns at. */
  burnPerDay: number
  /** The window the burn is averaged over, e.g. "last 7 days". */
  burnWindow?: string
  /** Days the balance lasts at that burn. Defaults to balance ÷ burn, rounded. */
  runwayDays?: number
  /** The first day of the projection, as YYYY-MM-DD. */
  today: string
  /** Days drawn, today included. Defaults to 14 (two weeks). */
  horizon?: number
  /**
   * Below `threshold`, add `amount`, paid from `method`. The switch starts at `enabled`; leave the rule
   * out to hide its row, its level and any reload on the picture.
   */
  autoTopUp?: {
    enabled: boolean
    threshold: number
    amount: number
    method?: string
    /** The last day the method can pay, as YYYY-MM-DD; reloads after it fail and the days draw hollow. */
    expires?: string
  }
  /** Below `threshold`, send an email to `sendTo`. Leave out to hide its row and its level. */
  lowBalanceAlert?: { threshold: number; sendTo: string }
  /** Credit on top of the balance; variants that show it add it to the funds available. */
  credit?: number
  /** Money on its way in, e.g. a wire waiting on confirmation, with one line on what it is. */
  pending?: { amount: number; detail: string }
  /** What falls due soon, e.g. { label: "Renewals in the next 30 days", amount: 14870 }; variants that show it draw how much of it the funds cover. */
  due?: { label: string; amount: number }
  /** A footnote under the rules, e.g. who shares the wallet. */
  note?: string
  /** Label of the round corner button, e.g. "Payment history". */
  action?: string
  onAction?: () => void
  /** Called when the auto top-up switch flips. */
  onAutoTopUpChange?: (enabled: boolean) => void
  /** Called from the low-balance rule's Edit. */
  onEditAlert?: () => void
  /** The main button, e.g. "Add funds". */
  primaryAction?: string
  onPrimaryAction?: () => void
}

export const sample: RunwayProps = {
  title: "Balance and runway",
  subtitle: "One wallet pays for every API and subaccount",
  currency: "EUR",
  balance: 4318.6,
  burnPerDay: 541,
  burnWindow: "last 7 days",
  runwayDays: 8,
  today: "2026-12-14",
  horizon: 14,
  autoTopUp: { enabled: true, threshold: 1500, amount: 5000, method: "Visa ending 4421" },
  lowBalanceAlert: { threshold: 2000, sendTo: "billing@example.com" },
  note: "Shared by all 4 subaccounts. Halden Video has its own €400 credit limit. Auto reload checks the balance every 6 minutes.",
  action: "Payment history",
}
