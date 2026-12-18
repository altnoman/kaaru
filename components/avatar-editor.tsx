"use client"

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ShuffleIcon, Tick02Icon } from "@hugeicons/core-free-icons"

import {
  AVATAR_PARTS,
  HEADWEAR,
  avatarColor,
  avatarNodes,
  defaultAvatar,
  luminance,
  type AvatarColor,
  type AvatarColorKey,
  type AvatarOption,
  type AvatarPartKey,
  type AvatarSpec,
} from "@/lib/avatar"
import { Avatar, svgToReact } from "./avatar"

type Props = { value: AvatarSpec; onChange: (next: AvatarSpec) => void }

type TabId = AvatarPartKey | "background"
type Tab = {
  id: TabId
  label: string
  /** The color rows shown above the options. */
  colors: AvatarColorKey[]
  /** The part of the face the thumbnails zoom in on, as a viewBox. */
  view: string
}

const FULL = "0 0 64 64"
const FACE = "13 14 38 38"
const HEAD = "6 2 52 52"

const TABS: Tab[] = [
  { id: "face", label: "Face", colors: ["skin"], view: "4 4 56 56" },
  { id: "hair", label: "Hair", colors: ["hairColor", "hatColor"], view: HEAD },
  { id: "eyes", label: "Eyes", colors: [], view: "15 16 34 34" },
  { id: "brows", label: "Brows", colors: ["hairColor"], view: "15 14 34 34" },
  { id: "nose", label: "Nose", colors: [], view: "15 18 34 34" },
  { id: "mouth", label: "Mouth", colors: [], view: "15 24 34 34" },
  { id: "facialHair", label: "Facial hair", colors: ["hairColor"], view: FACE },
  { id: "glasses", label: "Glasses", colors: [], view: "12 11 40 40" },
  { id: "top", label: "Top", colors: ["topColor"], view: "4 12 52 52" },
  { id: "accessory", label: "Accessory", colors: [], view: FULL },
  { id: "background", label: "Background", colors: [], view: FULL },
]

const COLOR_LABELS: Record<AvatarColorKey, string> = {
  skin: "Skin tone",
  hairColor: "Hair color",
  hatColor: "Headwear color",
  topColor: "Top color",
  background: "Background",
}

/** A mini avatar cropped to the part being picked, so each option shows its result. */
function Thumb({ spec, view }: { spec: AvatarSpec; view: string }) {
  const [x, y, w, h] = view.split(" ").map(Number)
  return (
    <svg viewBox={view} aria-hidden="true" focusable="false" {...stylex.props(styles.thumbArt)}>
      <rect x={x} y={y} width={w} height={h} fill={avatarColor("background", spec.background)} />
      {avatarNodes(spec).map(svgToReact)}
    </svg>
  )
}

/** Arrow keys, Home and End move through a radio group and choose as they go, wrapping at the ends. */
function nextIndex(e: KeyboardEvent, i: number, count: number): number | null {
  switch (e.key) {
    case "ArrowRight":
    case "ArrowDown":
      return (i + 1) % count
    case "ArrowLeft":
    case "ArrowUp":
      return (i - 1 + count) % count
    case "Home":
      return 0
    case "End":
      return count - 1
    default:
      return null
  }
}

type GroupProps<T extends { id: string; label: string }> = {
  label: string
  options: readonly T[]
  value: string
  onSelect: (id: string) => void
  render: (option: T, checked: boolean) => ReactNode
  itemStyle: (checked: boolean) => stylex.StyleXStyles
  groupStyle: stylex.StyleXStyles
  labelId?: string
}

function RadioGroup<T extends { id: string; label: string }>({ label, options, value, onSelect, render, itemStyle, groupStyle, labelId }: GroupProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const selected = Math.max(
    0,
    options.findIndex((o) => o.id === value),
  )
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const to = nextIndex(e, i, options.length)
    if (to === null) return
    e.preventDefault()
    onSelect(options[to].id)
    refs.current[to]?.focus()
  }
  return (
    <div role="radiogroup" aria-label={labelId ? undefined : label} aria-labelledby={labelId} {...stylex.props(groupStyle)}>
      {options.map((o, i) => {
        const checked = o.id === value
        return (
          <button
            key={o.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={o.label}
            tabIndex={i === selected ? 0 : -1}
            onClick={() => onSelect(o.id)}
            onKeyDown={(e) => onKeyDown(e, i)}
            {...stylex.props(itemStyle(checked))}
          >
            {render(o, checked)}
          </button>
        )
      })}
    </div>
  )
}

function SwatchRow({ field, value, onSelect }: { field: AvatarColorKey; value: string; onSelect: (id: string) => void }) {
  const labelId = useId()
  const palette = AVATAR_PARTS[field] as readonly AvatarColor[]
  const current = palette.find((c) => c.id === value)
  return (
    <div {...stylex.props(styles.colorRow)}>
      <p id={labelId} {...stylex.props(styles.rowLabel)}>
        {COLOR_LABELS[field]}
        <span {...stylex.props(styles.rowValue)}>{current?.label}</span>
      </p>
      <RadioGroup
        label={COLOR_LABELS[field]}
        labelId={labelId}
        options={palette}
        value={value}
        onSelect={onSelect}
        groupStyle={styles.swatches}
        itemStyle={(checked) => [styles.swatch, checked && styles.swatchOn]}
        render={(c, checked) => (
          <span {...stylex.props(styles.swatchDot, styles.dotColor(c.value))}>
            {checked ? <HugeiconsIcon icon={Tick02Icon} size={14} strokeWidth={2.2} color={luminance(c.value) > 0.45 ? "#17181a" : "#ffffff"} /> : null}
          </span>
        )}
      />
    </div>
  )
}

/**
 * Builds an avatar from parts: a large live preview, part tabs, option thumbnails that show each
 * option on the person's own avatar, and color rows. Tabs and options follow the ARIA tabs and
 * radio group patterns: arrow keys move and choose, Home and End jump to the ends.
 */
export function AvatarEditor({ value, onChange }: Props) {
  const [tab, setTab] = useState<TabId>("face")
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const base = useId()
  const current = TABS.find((t) => t.id === tab) ?? TABS[0]
  const set = <K extends keyof AvatarSpec>(key: K, v: AvatarSpec[K]) => onChange({ ...value, [key]: v })

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const to = nextIndex(e, i, TABS.length)
    if (to === null) return
    e.preventDefault()
    setTab(TABS[to].id)
    tabRefs.current[to]?.focus()
    tabRefs.current[to]?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }

  // The options of the open tab, and how each one changes the spec.
  const options: readonly AvatarOption[] = current.id === "background" ? AVATAR_PARTS.background : AVATAR_PARTS[current.id]
  const field: keyof AvatarSpec = current.id
  const optionSpec = (id: string): AvatarSpec => ({ ...value, [field]: id }) as AvatarSpec
  // Headwear only shows its color row when headwear is on, or while picking hair.
  const colors = current.colors.filter((c) => c !== "hatColor" || HEADWEAR.includes(value.hair))

  return (
    <div {...stylex.props(styles.root)}>
      <div {...stylex.props(styles.previewCol)}>
        <div {...stylex.props(styles.preview)}>
          <Avatar spec={value} size={192} label="Your avatar" />
        </div>
        <button type="button" onClick={() => onChange(defaultAvatar(`${Date.now()}-${Math.random()}`))} {...stylex.props(styles.shuffle)}>
          <HugeiconsIcon icon={ShuffleIcon} size={16} strokeWidth={1.8} />
          <span>Shuffle</span>
        </button>
      </div>

      <div {...stylex.props(styles.picker)}>
        <div role="tablist" aria-label="Avatar parts" {...stylex.props(styles.tabs)}>
          {TABS.map((t, i) => {
            const on = t.id === tab
            return (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                id={`${base}-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls={`${base}-panel`}
                tabIndex={on ? 0 : -1}
                onClick={() => setTab(t.id)}
                onKeyDown={(e) => onTabKey(e, i)}
                {...stylex.props(styles.tab, on && styles.tabOn)}
              >
                {t.label}
              </button>
            )
          })}
        </div>

        <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${current.id}`} {...stylex.props(styles.panel)}>
          {colors.map((c) => (
            <SwatchRow key={c} field={c} value={value[c]} onSelect={(id) => set(c, id)} />
          ))}
          <RadioGroup
            label={current.label}
            options={options}
            value={String(value[field])}
            onSelect={(id) => onChange(optionSpec(id))}
            groupStyle={styles.grid}
            itemStyle={(checked) => [styles.option, checked && styles.optionOn]}
            render={(o, checked) => (
              <>
                <span {...stylex.props(styles.thumb)}>
                  <Thumb spec={optionSpec(o.id)} view={current.view} />
                </span>
                <span {...stylex.props(styles.optionLabel, checked && styles.optionLabelOn)}>{o.label}</span>
              </>
            )}
          />
        </div>
      </div>
    </div>
  )
}

const FOCUS = {
  outlineStyle: { default: "none", ":focus-visible": "solid" },
  outlineWidth: 2,
  outlineColor: "var(--k-focus)",
  outlineOffset: 2,
} as const

const styles = stylex.create({
  root: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "flex-start",
    gap: 24,
    minWidth: 0,
    color: "var(--k-text)",
  },
  previewCol: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 12,
    flexGrow: 1,
    flexShrink: 0,
    flexBasis: 200,
    maxWidth: { default: null, "@media (min-width: 720px)": 220 },
  },
  preview: {
    display: "grid",
    placeItems: "center",
    width: "100%",
  },
  shuffle: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    height: 36,
    paddingInline: 16,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "var(--k-fill)", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-text)",
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    cursor: "pointer",
    ...FOCUS,
  },
  picker: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
    flexGrow: 999,
    flexShrink: 1,
    flexBasis: 280,
    minWidth: 0,
  },
  tabs: {
    display: "flex",
    gap: 4,
    overflowX: "auto",
    overscrollBehaviorX: "contain",
    scrollbarWidth: "none",
    marginInline: -4,
    paddingInline: 4,
    paddingBlock: 4,
  },
  tab: {
    flexShrink: 0,
    height: 32,
    paddingInline: 12,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-muted)",
    font: "inherit",
    fontSize: 13,
    fontWeight: 500,
    whiteSpace: "nowrap",
    cursor: "pointer",
    ...FOCUS,
  },
  tabOn: {
    backgroundColor: { default: "var(--k-tint)", ":hover": "var(--k-tint)" },
    color: "var(--k-text)",
  },
  panel: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
    minWidth: 0,
  },
  colorRow: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  rowLabel: {
    display: "flex",
    gap: 8,
    margin: 0,
    fontSize: 13,
    fontWeight: 500,
  },
  rowValue: {
    color: "var(--k-muted)",
    fontWeight: 400,
  },
  swatches: {
    display: "flex",
    flexWrap: "wrap",
    gap: 4,
  },
  swatch: {
    display: "grid",
    placeItems: "center",
    width: 36,
    height: 36,
    padding: 0,
    borderWidth: 0,
    borderRadius: 999,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill-hover)" },
    cursor: "pointer",
    ...FOCUS,
  },
  swatchOn: {
    backgroundColor: { default: "var(--k-tint)", ":hover": "var(--k-tint)" },
  },
  swatchDot: {
    display: "grid",
    placeItems: "center",
    width: 26,
    height: 26,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "var(--k-line)",
  },
  dotColor: (c: string) => ({ backgroundColor: c }),
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(76px, 1fr))",
    gap: 6,
  },
  option: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 6,
    minWidth: 0,
    paddingTop: 6,
    paddingBottom: 8,
    paddingInline: 6,
    borderWidth: 0,
    borderRadius: 14,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill-hover)" },
    color: "var(--k-muted)",
    font: "inherit",
    cursor: "pointer",
    ...FOCUS,
  },
  optionOn: {
    backgroundColor: { default: "var(--k-tint)", ":hover": "var(--k-tint)" },
  },
  thumb: {
    display: "block",
    width: "100%",
    maxWidth: 72,
    aspectRatio: "1",
    borderRadius: 12,
    overflow: "hidden",
  },
  thumbArt: {
    display: "block",
    width: "100%",
    height: "100%",
  },
  optionLabel: {
    maxWidth: "100%",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontSize: 12,
    lineHeight: "16px",
  },
  optionLabelOn: {
    color: "var(--k-text)",
    fontWeight: 500,
  },
})
