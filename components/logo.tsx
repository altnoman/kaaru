import * as stylex from "@stylexjs/stylex"

import grids from "./logo-grids.json"

/** The swapped-in piece. Also the moving part of the error pages' drawing (error-art.tsx). */
export const RED = "#e0603f"

/**
 * Kaaru's mark: a K set from small tiles, the way the library builds pages
 * from small parts. The red tiles are the swapped-in piece. Below 40px it
 * uses a 5×5 grid so each tile stays visible.
 */
export function KaaruMark({ size = 22 }: { size?: number }) {
  const grid = size < 40 ? grids.small : grids.large
  const n = grid.length
  const pitch = 64 / n
  const tile = pitch * 0.8
  const inset = (pitch - tile) / 2
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden {...stylex.props(styles.mark)}>
      {grid.flatMap((row, y) =>
        [...row].map((c, x) => (
          <rect
            key={`${x}-${y}`}
            x={x * pitch + inset}
            y={y * pitch + inset}
            width={tile}
            height={tile}
            rx={tile * 0.22}
            fill={c === "R" ? RED : "currentColor"}
            fillOpacity={c === "." ? 0.1 : 1}
          />
        )),
      )}
    </svg>
  )
}

export function KaaruLogo({ size = 22 }: { size?: number }) {
  return (
    <span {...stylex.props(styles.logo)}>
      <KaaruMark size={size} />
      <span {...stylex.props(styles.word)} style={{ fontSize: size * 1.05 }}>
        Kaaru
      </span>
    </span>
  )
}

const styles = stylex.create({
  mark: { display: "block", flexShrink: 0 },
  logo: { display: "inline-flex", alignItems: "center", gap: 9 },
  word: { fontWeight: 400, letterSpacing: "-0.04em", lineHeight: 1 },
})
