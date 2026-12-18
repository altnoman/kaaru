import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowExpandDiagonal01Icon } from "@hugeicons/core-free-icons"

import type { CardProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Dialplan's frosted card: translucent white over the luminous canvas with a 24px blur, 20px corners,
 * no edge and no shadow. The head is a 16px regular title (18 medium on phones) over a 12px muted
 * subtitle; the corner action is a 36px gray round button that names the action (44 on phones).
 */
export function Card({ title, subtitle, action, onAction, children }: CardProps) {
  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 {...stylex.props(s.title)}>{title}</h2>
          {subtitle ? <p {...stylex.props(s.subtitle)}>{subtitle}</p> : null}
        </div>
        {action ? (
          <button type="button" aria-label={action} title={action} onClick={onAction} {...stylex.props(s.round)}>
            <HugeiconsIcon icon={ArrowExpandDiagonal01Icon} size={18} strokeWidth={1.6} aria-hidden />
          </button>
        ) : null}
      </header>
      {children}
    </section>
  )
}

const s = stylex.create({
  card: {
    boxSizing: "border-box",
    position: "relative",
    width: "100%",
    minWidth: 0,
    padding: { default: 20, [PHONE]: 16 },
    borderRadius: 20,
    backgroundColor: "rgba(255,255,255,0.62)",
    backdropFilter: "blur(24px) saturate(1.2)",
    WebkitBackdropFilter: "blur(24px) saturate(1.2)",
    display: "flex",
    flexDirection: "column",
    gap: { default: 16, [PHONE]: 14 },
    color: "#232322",
  },
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minWidth: 0 },
  titles: { display: "grid", gap: 3, minWidth: 0 },
  title: { margin: 0, fontSize: { default: 16, [PHONE]: 18 }, fontWeight: { default: 400, [PHONE]: 500 }, lineHeight: 1.25, letterSpacing: "-0.005em" },
  subtitle: { margin: 0, fontSize: { default: 12, [PHONE]: 13 }, color: "#6B6B68", lineHeight: 1.4 },
  round: {
    appearance: "none",
    borderWidth: 0,
    padding: 0,
    cursor: "pointer",
    display: "inline-grid",
    placeItems: "center",
    flexShrink: 0,
    width: { default: 36, [PHONE]: 44 },
    height: { default: 36, [PHONE]: 44 },
    borderRadius: 999,
    backgroundColor: { default: "#ECECEB", ":hover": "#E2E2E1" },
    color: "#232322",
    transitionProperty: "background-color, transform",
    transitionDuration: "140ms",
    ":active": { transform: "scale(0.97)" },
    outline: { default: "none", ":focus-visible": "2px solid #232322" },
    outlineOffset: 2,
  },
})
