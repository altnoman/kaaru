/** Every switch variant takes these props: one setting turned on or off right away. Controlled. */
export type SwitchProps = {
  checked: boolean
  onChange: (checked: boolean) => void
  /** Accessible name, e.g. "Auto top-up". */
  label: string
  disabled?: boolean
}

export const sample = {
  label: "Auto top-up when balance falls below $50",
  checked: true,
} satisfies Omit<SwitchProps, "onChange">
