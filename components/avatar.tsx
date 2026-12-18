import { createElement, type ReactElement } from "react"
import * as stylex from "@stylexjs/stylex"

import { avatarColor, avatarKey, avatarNodes, frameRadius, type AvatarShape, type AvatarSpec, type SvgNode } from "@/lib/avatar"

// SVG attribute names React spells in camelCase.
const REACT_NAMES: Record<string, string> = { "fill-rule": "fillRule", "clip-rule": "clipRule", "clip-path": "clipPath", "fill-opacity": "fillOpacity" }

/** One engine node as a React element. */
export function svgToReact(node: SvgNode, key: number): ReactElement {
  const props: Record<string, string | number> = { key }
  for (const [k, v] of Object.entries(node.attrs)) props[REACT_NAMES[k] ?? k] = v
  return createElement(node.tag, props, node.children?.map(svgToReact))
}

type Props = {
  spec: AvatarSpec
  /** Width and height in CSS pixels. */
  size?: number
  /** Names the picture for screen readers; without it the avatar is decorative. */
  label?: string
  /** The frame: a rounded square by default. */
  shape?: AvatarShape
}

/**
 * A built avatar, drawn as inline SVG. Server-safe: no state, no effects, no client JS.
 */
export function Avatar({ spec, size = 40, label, shape = "rounded" }: Props) {
  const r = frameRadius(shape)
  // The same spec always gets the same clip id, so repeats on one page share an identical clip.
  const clip = `kav-${avatarKey(spec)}-${shape}`
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const }
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} focusable="false" {...stylex.props(styles.svg)} {...a11y}>
      {r > 0 ? (
        <defs>
          <clipPath id={clip}>
            <rect width="64" height="64" rx={r} />
          </clipPath>
        </defs>
      ) : null}
      <g clipPath={r > 0 ? `url(#${clip})` : undefined}>
        <rect width="64" height="64" fill={avatarColor("background", spec.background)} />
        {avatarNodes(spec).map(svgToReact)}
      </g>
    </svg>
  )
}

const styles = stylex.create({
  svg: { display: "block", flexShrink: 0 },
})
