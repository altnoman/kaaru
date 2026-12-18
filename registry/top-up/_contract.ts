import type { IconSvgElement } from "@hugeicons/react"

/**
 * Every top-up variant takes these props: the add-funds panel behind a wallet's main button, as a side
 * drawer (desktop) or bottom sheet (phone). An amount from presets or typed in, how to pay, the auto
 * reload rule and a low balance alert, with one confirm button that names the amount.
 */
export type TopUpPreset = {
  id: string
  /** The choice as written, e.g. "€2,000". */
  label: string
  /** The same amount in currency units. */
  amount: number
  /** A quiet line under the amount on the preset, e.g. "Covers Dec 22–28". */
  detail?: string
}

export type TopUpMethod = {
  id: string
  label: string
  /** A note under the method, e.g. "This card expires on Dec 31." */
  note?: string
  /** A glyph before the method's name, e.g. a card or bank icon. */
  icon?: IconSvgElement
}

/** What the person chose, handed to onConfirm. */
export type TopUpValues = {
  amount: number
  methodId: string
  /** Present when the panel shows the auto reload rule. */
  autoReload?: { on: boolean; threshold: number; amount: number }
  /** Present when the panel shows the low balance alert. */
  alertBelow?: number
}

export type TopUpProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  /** One line under the title, e.g. the balance now and who shares it. */
  subtitle: string
  /** ISO 4217 code the amounts are in, e.g. "EUR". Field labels and the confirm button use its symbol. */
  currency: string
  presets: TopUpPreset[]
  /** The preset picked when the panel opens. Defaults to the first. */
  defaultPresetId?: string
  /** Adds a "Custom" choice that shows an amount field. */
  allowCustom?: boolean
  /** Ways to pay, e.g. the card on file. */
  methods: TopUpMethod[]
  /** The method picked when the panel opens. Defaults to the first. */
  defaultMethodId?: string
  /**
   * The automatic reload: below `threshold`, add `amount`. Leave out to hide its switch and fields.
   * The switch starts at `on` and follows the prop when the page changes it.
   */
  autoReload?: { on: boolean; threshold: number; amount: number; note?: string }
  /** Called as the auto reload switch flips. */
  onAutoReloadChange?: (on: boolean) => void
  /** The low balance alert: an email below `threshold`. Leave out to hide it. */
  lowBalanceAlert?: { threshold: number; note?: string }
  /** A closing line under the form. */
  note?: string
  /** Called with what was chosen when the confirm button is pressed; the panel then closes. */
  onConfirm?: (values: TopUpValues) => void
  /**
   * "modal" (default) opens over the page.
   * "inline" renders the panel in place, for previews and docs.
   */
  presentation?: "modal" | "inline"
  /** A text button after the method's note, e.g. "Update card". */
  methodAction?: string
  onMethodAction?: (methodId: string) => void
}

export const sample: Omit<TopUpProps, "open" | "onOpenChange"> = {
  title: "Add funds",
  subtitle: "Balance €4,318.60 · shared by every subaccount",
  currency: "EUR",
  presets: [
    { id: "500", label: "€500", amount: 500 },
    { id: "2000", label: "€2,000", amount: 2000 },
    { id: "5000", label: "€5,000", amount: 5000 },
  ],
  defaultPresetId: "2000",
  allowCustom: true,
  methods: [
    { id: "card", label: "Visa ending 4421" },
    { id: "paypal", label: "PayPal" },
  ],
  defaultMethodId: "card",
  autoReload: { on: true, threshold: 1500, amount: 5000, note: "Checks the balance every 6 minutes. Card or PayPal only." },
  lowBalanceAlert: { threshold: 2000, note: "Emails billing@example.com, checked hourly." },
  note: "Shared by all 4 subaccounts. Halden Video has its own €400 credit limit.",
}
