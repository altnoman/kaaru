import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Key01Icon, SmartPhone01Icon } from "@hugeicons/core-free-icons"

import { sample } from "../_contract"
import { Tooltip } from "./component"

const PHONE = "@media (max-width: 860px)"

export default function Example() {
  return (
    <div {...stylex.props(styles.page, styles.center)}>
      <div role="group" aria-label="Build" {...stylex.props(styles.track)}>
        <Tooltip {...sample} open>
          <span role="link" aria-disabled="true" aria-label={sample.label} tabIndex={0} {...stylex.props(styles.item)}>
            <HugeiconsIcon icon={SmartPhone01Icon} size={19} strokeWidth={1.5} aria-hidden />
          </span>
        </Tooltip>
        <Tooltip label="API keys" detail="Build">
          <span role="link" aria-disabled="true" aria-label="API keys" tabIndex={0} {...stylex.props(styles.item)}>
            <HugeiconsIcon icon={Key01Icon} size={19} strokeWidth={1.5} aria-hidden />
          </span>
        </Tooltip>
      </div>
    </div>
  )
}

const styles = stylex.create({
  // Tieline's warm canvas with the cool sky, lilac and aqua wash from the top of its page.
  page: {
    boxSizing: "border-box",
    width: "100%",
    minHeight: "100%",
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 16,
    paddingBlock: 32,
    paddingInline: { default: 32, [PHONE]: 16 },
    backgroundColor: "#F5F4EE",
    backgroundImage:
      "radial-gradient(55% 95% at 22% 0%, rgba(140, 206, 246, 0.6), transparent 70%), radial-gradient(45% 90% at 88% 0%, rgba(186, 170, 246, 0.55), transparent 72%), radial-gradient(35% 70% at 58% 10%, rgba(160, 226, 236, 0.4), transparent 70%)",
    backgroundSize: "100% 560px",
    backgroundRepeat: "no-repeat",
    backgroundPosition: "0 -64px",
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
  },
  center: { justifyContent: "center", alignItems: "flex-start" },
  // Tieline's frosted nav track with its light-catching rim, and a bare icon item inside it.
  track: {
    position: "relative",
    display: "flex",
    alignItems: "center",
    gap: 2,
    padding: 4,
    marginBottom: 40,
    borderRadius: 999,
    backgroundImage:
      "linear-gradient(180deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 48%), linear-gradient(135deg, rgba(255, 255, 255, 0.62) 0%, rgba(255, 255, 255, 0.24) 55%, rgba(255, 255, 255, 0.38) 100%)",
    backdropFilter: "blur(18px) saturate(170%)",
    WebkitBackdropFilter: "blur(18px) saturate(170%)",
    "::before": {
      content: '""',
      position: "absolute",
      inset: 0,
      borderRadius: "inherit",
      padding: 1,
      backgroundImage:
        "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.35) 30%, rgba(255, 255, 255, 0.05) 55%, rgba(14, 14, 12, 0.07) 80%, rgba(255, 255, 255, 0.55) 100%)",
      maskImage: "linear-gradient(#000 0 0), linear-gradient(#000 0 0)",
      maskClip: "content-box, border-box",
      maskComposite: "exclude",
      pointerEvents: "none",
    },
  },
  item: {
    position: "relative",
    zIndex: 1,
    display: "inline-flex",
    alignItems: "center",
    height: 40,
    minWidth: 40,
    paddingInline: 10.5,
    borderRadius: 999,
    color: "#3A3A35",
    backgroundColor: { default: "transparent", ":hover": "rgba(255, 255, 255, 0.72)", ":focus-visible": "rgba(255, 255, 255, 0.72)" },
    outline: { default: "none", ":focus-visible": "2px solid #A673EE" },
    outlineOffset: 2,
    cursor: "default",
    transitionProperty: "background-color",
    transitionDuration: "160ms",
  },
})
