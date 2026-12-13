import * as stylex from "@stylexjs/stylex"

const PHONE = "@media (max-width: 639px)"
const TABLET = "@media (min-width: 640px) and (max-width: 1023px)"

type Props = {
  title: string
  subtitle?: React.ReactNode
  /** Small line above the title, such as a back link. */
  eyebrow?: React.ReactNode
  /** Right side: counts and view controls. */
  side?: React.ReactNode
}

/** Big medium title, muted subtitle, and the page's counts on the right. */
export function PageHead({ title, subtitle, eyebrow, side }: Props) {
  return (
    <header {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.text)}>
        {eyebrow ? <div {...stylex.props(styles.eyebrow)}>{eyebrow}</div> : null}
        <h1 {...stylex.props(styles.title)}>{title}</h1>
        {subtitle ? <div {...stylex.props(styles.subtitle)}>{subtitle}</div> : null}
      </div>
      {side ? <div {...stylex.props(styles.side)}>{side}</div> : null}
    </header>
  )
}

const styles = stylex.create({
  root: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "flex-end",
    justifyContent: "space-between",
    columnGap: 32,
    rowGap: 20,
    marginBottom: { default: 40, [PHONE]: 28 },
  },
  text: { display: "flex", flexDirection: "column", minWidth: 0, maxWidth: 720 },
  eyebrow: { marginBottom: 16, fontSize: 14, color: "var(--k-muted)" },
  title: {
    margin: 0,
    fontSize: { default: 48, [TABLET]: 36, [PHONE]: 30 },
    lineHeight: { default: "48px", [TABLET]: "40px", [PHONE]: "36px" },
    fontWeight: 500,
    letterSpacing: "-0.02em",
    textWrap: "balance",
    overflowWrap: "anywhere",
  },
  subtitle: {
    marginTop: 16,
    maxWidth: 560,
    fontSize: 16,
    lineHeight: "24px",
    color: "var(--k-muted)",
    textWrap: "pretty",
  },
  side: { display: "flex", alignItems: "center", gap: 20, flexShrink: 0 },
})
