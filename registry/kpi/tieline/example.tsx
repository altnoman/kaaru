import * as stylex from "@stylexjs/stylex"

import { sample } from "../_contract"
import { Kpi } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  return (
    <div {...stylex.props(styles.page)}>
      <div {...stylex.props(styles.plate)}>
        <div {...stylex.props(styles.slot)}>
          <Kpi {...sample} />
        </div>
      </div>
    </div>
  )
}

const RIM =
  "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.35) 30%, rgba(255, 255, 255, 0.05) 55%, rgba(14, 14, 12, 0.07) 80%, rgba(255, 255, 255, 0.55) 100%)"

const styles = stylex.create({
  // Tieline's page behind its key numbers: on desktop the sky, lilac and aqua wash at the top of
  // the page; on phones, where the numbers sit further down, the warm canvas with its faint light.
  page: {
    display: "flex",
    justifyContent: "flex-start",
    paddingBlock: 24,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#F5F4EE",
    backgroundImage: {
      default:
        "radial-gradient(55% 95% at 22% 0%, rgba(140, 206, 246, 0.6), transparent 70%), radial-gradient(45% 90% at 88% 0%, rgba(186, 170, 246, 0.55), transparent 72%), radial-gradient(35% 70% at 58% 10%, rgba(160, 226, 236, 0.4), transparent 70%)",
      [PHONE]:
        "radial-gradient(50% 45% at 8% 70%, rgba(140, 206, 246, 0.3), transparent 70%), radial-gradient(45% 45% at 95% 92%, rgba(186, 170, 246, 0.3), transparent 70%), radial-gradient(35% 35% at 55% 45%, rgba(160, 226, 236, 0.18), transparent 70%)",
    },
    backgroundSize: { default: "1440px 560px", [PHONE]: "100% 100%" },
    backgroundRepeat: "no-repeat",
    backgroundPosition: { default: "0 -210px", [PHONE]: "0 0" },
  },
  // The glass card the tiles sit in on desktop, 10px all round; on phones the card drops away and
  // each tile is its own glass card on the wash.
  plate: {
    position: "relative",
    display: "flex",
    padding: { default: 10, [PHONE]: 0 },
    borderRadius: 22,
    backgroundImage: {
      default:
        "linear-gradient(180deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 30%), linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.56) 55%, rgba(255, 255, 255, 0.66) 100%)",
      [PHONE]: "none",
    },
    backdropFilter: { default: "blur(24px) saturate(160%)", [PHONE]: "none" },
    WebkitBackdropFilter: { default: "blur(24px) saturate(160%)", [PHONE]: "none" },
    "::before": {
      content: '""',
      display: { default: "block", [PHONE]: "none" },
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage: RIM,
      maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
      maskClip: "content-box, border-box",
      maskComposite: "exclude",
      pointerEvents: "none",
    },
  },
  slot: { width: 218, display: "grid" },
})
