import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Card } from "./component"

const PHONE = "@media (max-width: 860px)"

/** "87.6%" → "87.6" in light ink and "%" muted at 0.6 size, as Tieline's figures split it. */
function Figure({ text }: { text: string }) {
  const m = /^([^\d-+]*)([-+]?[\d.,:]+)(.*)$/.exec(text)
  const [pre, num, post] = m ? [m[1], m[2], m[3]] : ["", text, ""]
  return (
    <span {...stylex.props(styles.big)}>
      {pre ? <span {...stylex.props(styles.unit, styles.pre)}>{pre}</span> : null}
      {num}
      {post ? <span {...stylex.props(styles.unit)}>{post}</span> : null}
    </span>
  )
}

export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.slot)}>
        <Card title={sample.title} subtitle={sample.subtitle} action={sample.action}>
          <div {...stylex.props(styles.body)}>
            <Figure text={sample.figure} />
            <p {...stylex.props(styles.note)}>{sample.note}</p>
          </div>
        </Card>
      </div>
    </div>
  )
}

const styles = stylex.create({
  // Tieline's page behind its lower cards: the warm canvas with the faint sky, lilac and aqua light.
  page: {
    boxSizing: "border-box",
    width: "100%",
    display: "flex",
    justifyContent: "center",
    paddingBlock: 24,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#F5F4EE",
    backgroundImage:
      "radial-gradient(50% 45% at 8% 70%, rgba(140, 206, 246, 0.3), transparent 70%), radial-gradient(45% 45% at 95% 92%, rgba(186, 170, 246, 0.3), transparent 70%), radial-gradient(35% 35% at 55% 45%, rgba(160, 226, 236, 0.18), transparent 70%)",
  },
  slot: { width: "100%", maxWidth: 449, display: "grid" },
  body: { display: "grid", gap: 8 },
  big: { fontSize: 36, fontWeight: 300, letterSpacing: "-0.03em", lineHeight: 1, fontVariantNumeric: "tabular-nums" },
  unit: { color: "#6B6A64", fontSize: "0.6em", marginLeft: 2 },
  pre: { marginLeft: 0, marginRight: 2 },
  note: { margin: 0, fontSize: 12, color: "#6B6A64" },
})
