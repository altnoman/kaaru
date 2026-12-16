/** Every switch variant takes these props: one setting turned on or off right away. Controlled. */
export type SwitchProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  /** Accessible name, e.g. "Auto top-up". */
  label: string
  disabled?: boolean
  /** The surface it sits on: "light" (default) on white, "dark" on a glass or dark card. */
  tone?: "light" | "dark"
}

export const sample = {
  label: "Auto top-up when balance falls below $50",
  checked: true,
} satisfies Omit<SwitchProps, "onChange">
