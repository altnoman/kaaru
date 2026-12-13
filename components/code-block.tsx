import * as stylex from "@stylexjs/stylex"

export function CodeBlock({ code, label }: { code: string; label: string }) {
  return (
    <pre aria-label={label} tabIndex={0} {...stylex.props(styles.pre)}>
      <code>{code}</code>
    </pre>
  )
}

const styles = stylex.create({
  pre: {
    margin: 0,
    padding: 20,
    overflowX: "auto",
    // A sideways swipe at the end stays here, instead of turning into the browser's back gesture.
    overscrollBehaviorX: "contain",
    borderRadius: 20,
    backgroundColor: "var(--k-fill)",
    fontFamily: "var(--font-mono), ui-monospace, monospace",
    fontSize: 12.5,
    lineHeight: 1.7,
    color: "var(--k-text)",
  },
})
