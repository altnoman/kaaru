"use client"

import { forwardRef, useCallback, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode, type RefObject } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import { ArrowDown01Icon, ArrowRight01Icon, ArrowUpDownIcon, Tick02Icon } from "@hugeicons/core-free-icons"

import type { RateTableColumn, RateTableProps, RateTableRow } from "../_contract"

const PHONE = "@media (max-width: 860px)"
const REDUCED = "@media (prefers-reduced-motion: reduce)"
/** The glass sheen: a top highlight over a translucent white fill. */
const SHEEN =
  "linear-gradient(180deg, rgba(255, 255, 255, 0.45) 0%, rgba(255, 255, 255, 0) 30%), linear-gradient(135deg, rgba(255, 255, 255, 0.78) 0%, rgba(255, 255, 255, 0.56) 55%, rgba(255, 255, 255, 0.66) 100%)"
const BLUR = "blur(24px) saturate(160%)"
/** The glass rim: a gradient hairline that catches light top left and dims bottom right, instead of a solid border. */
const RIM =
  "linear-gradient(140deg, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.35) 30%, rgba(255, 255, 255, 0.05) 55%, rgba(14, 14, 12, 0.07) 80%, rgba(255, 255, 255, 0.55) 100%)"
/** The "all" choice of the filter menu. */
const ALL = "\u0000all"

const int = new Intl.NumberFormat("en-US")
/** A cell as its column reads: "int" → 18,420, "pct" → 71.0%, otherwise as written. */
function formatAs(format: RateTableColumn["format"], v: string | number | undefined): string {
  if (v === undefined) return ""
  if (typeof v === "string" || !format) return String(v)
  return format === "int" ? int.format(Math.round(v)) : `${v.toFixed(1)}%`
}

/**
 * A pill toolbar over a sortable table on desktop: the row count, a filter menu and, in each row,
 * the rate as a short bar that turns to gray stripes under the weak line, with a round open button
 * at the end. On the phone the rows become one tap each, the rate trailing over its bar, and a Sort
 * menu joins the toolbar.
 */
export function RateTable({
  title,
  subtitle,
  columns,
  rows: input,
  rateKey,
  weakBelow = 90,
  countNoun = "rows",
  filter,
  sort: initialSort,
  rowMeta,
  onOpen,
}: RateTableProps) {
  const headingId = useId()
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 }>(() =>
    initialSort ? { key: initialSort.key, dir: initialSort.dir === "desc" ? -1 : 1 } : { key: rateKey, dir: 1 },
  )
  const [picked, setPicked] = useState(ALL)
  const nameKey = columns[0]?.key
  const choices = filter ? [...new Set(input.map((r) => String(r[filter.key])))] : []
  const active = filter && picked !== ALL && choices.includes(picked) ? picked : ALL
  const rows = input
    .filter((r) => !filter || active === ALL || String(r[filter.key]) === active)
    .sort((x, y) => {
      const a = x[sort.key],
        b = y[sort.key]
      return (typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b))) * sort.dir
    })
  const by = (key: string) => setSort((cur) => ({ key, dir: cur.key === key ? (cur.dir === 1 ? -1 : 1) : 1 }))
  const sortLabel = columns.find((c) => c.key === sort.key)?.label
  const rateFormat = columns.find((c) => c.key === rateKey)?.format ?? "pct"
  const volumeFormat = columns.find((c) => c.key === rowMeta?.volumeKey)?.format

  const where = (r: RateTableRow) => (rowMeta ? r[rowMeta.key] : undefined)
  const openLabel = (r: RateTableRow) => ["Open", r[nameKey], where(r)].filter((x) => x !== undefined && x !== "").join(" ")
  const metaLine = (r: RateTableRow) => {
    if (!rowMeta) return null
    const vol = rowMeta.volumeKey !== undefined ? formatAs(volumeFormat, r[rowMeta.volumeKey]) : ""
    const tail = [vol, vol ? rowMeta.volumeLabel : ""].filter(Boolean).join(" ")
    return tail ? `${String(r[rowMeta.key] ?? "")} · ${tail}` : String(r[rowMeta.key] ?? "")
  }

  return (
    <section aria-labelledby={headingId} {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <div {...stylex.props(s.titles)}>
          <h2 id={headingId} {...stylex.props(s.title)}>
            {title}
          </h2>
          <p {...stylex.props(s.sub)}>{subtitle}</p>
        </div>
      </header>

      <div {...stylex.props(s.toolbar)}>
        <span {...stylex.props(s.count)}>
          <span {...stylex.props(s.countNum)}>{rows.length}</span> {countNoun}
        </span>
        {filter && (
          <Menu
            label={filter.label}
            align="start"
            items={[
              { id: ALL, label: filter.allLabel, checked: active === ALL },
              ...choices.map((c) => ({ id: c, label: c, checked: active === c })),
            ]}
            onPick={setPicked}
            trigger={({ open: o, toggle, ref, id }) => (
              <PillButton ref={ref} icon={filter.icon} chevron aria-haspopup="menu" aria-expanded={o} aria-controls={o ? id : undefined} onClick={toggle}>
                {active === ALL ? filter.allLabel : active}
              </PillButton>
            )}
          />
        )}
        <span {...stylex.props(s.phoneOnly)}>
          <Menu
            label="Sort by"
            align="end"
            items={columns.map((c) => ({ id: c.key, label: c.label, checked: sort.key === c.key }))}
            onPick={by}
            trigger={({ open: o, toggle, ref, id }) => (
              <PillButton ref={ref} icon={ArrowUpDownIcon} aria-haspopup="menu" aria-expanded={o} aria-controls={o ? id : undefined} onClick={toggle}>
                {sortLabel} {sort.dir === 1 ? "↑" : "↓"}
              </PillButton>
            )}
          />
        </span>
      </div>

      {/* Desktop table */}
      <div {...stylex.props(s.deskOnly)}>
        <table {...stylex.props(s.table)}>
          <thead>
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={sort.key === c.key ? (sort.dir === 1 ? "ascending" : "descending") : "none"}
                  {...stylex.props(s.th, c.format && s.num)}
                >
                  <button type="button" onClick={() => by(c.key)} {...stylex.props(s.sortBtn, s.focus, sort.key === c.key && s.sortOn)}>
                    {c.label}
                    <HugeiconsIcon icon={ArrowUpDownIcon} size={12} strokeWidth={1.6} aria-hidden />
                  </button>
                </th>
              ))}
              <th scope="col" {...stylex.props(s.th)}>
                <span {...stylex.props(s.sr)}>Open</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const rate = Number(r[rateKey])
              const weak = rate < weakBelow
              return (
                <tr key={r.id} {...stylex.props(s.tr)}>
                  {columns.map((c, k) => (
                    <td key={c.key} {...stylex.props(s.td, c.format && s.num, k === 0 && s.strong)}>
                      {c.key === rateKey ? (
                        <span {...stylex.props(s.rate)}>
                          <span {...stylex.props(s.track)}>
                            <span {...stylex.props(s.fill, s.fw(rate), weak ? s.inkStripes : s.g2)} />
                          </span>
                          {formatAs(c.format, r[c.key])}
                        </span>
                      ) : (
                        formatAs(c.format, r[c.key])
                      )}
                    </td>
                  ))}
                  <td {...stylex.props(s.td, s.endCell)}>
                    <button type="button" aria-label={openLabel(r)} onClick={() => onOpen?.(r.id)} {...stylex.props(s.rowBtn, s.focus)}>
                      <HugeiconsIcon icon={ArrowRight01Icon} size={16} strokeWidth={1.6} aria-hidden />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Phone rows */}
      <ul {...stylex.props(s.phoneList)}>
        {rows.map((r) => {
          const rate = Number(r[rateKey])
          const weak = rate < weakBelow
          const line = metaLine(r)
          return (
            <li key={r.id}>
              <button type="button" onClick={() => onOpen?.(r.id)} {...stylex.props(s.pRow, s.focus)}>
                <span {...stylex.props(s.pName)}>
                  <span {...stylex.props(s.strong)}>{String(r[nameKey] ?? "")}</span>
                  {line ? <span {...stylex.props(s.pSub)}>{line}</span> : null}
                </span>
                <span {...stylex.props(s.pRate)}>
                  <span>{formatAs(rateFormat, r[rateKey])}</span>
                  <span {...stylex.props(s.track, s.pTrack)}>
                    <span {...stylex.props(s.fill, s.fw(rate), weak ? s.inkStripes : s.g2)} />
                  </span>
                </span>
                <span aria-hidden {...stylex.props(s.chev)}>
                  <HugeiconsIcon icon={ArrowRight01Icon} size={16} strokeWidth={1.6} aria-hidden />
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** A quiet pill button: a glyph, the label and an optional chevron. */
const PillButton = forwardRef<HTMLButtonElement, { children: ReactNode; icon?: IconSvgElement; chevron?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>>(
  function PillButton({ children, icon, chevron, ...rest }, ref) {
    return (
      <button ref={ref} type="button" {...rest} {...stylex.props(s.pill, s.focus)}>
        {icon && <HugeiconsIcon icon={icon} size={16} strokeWidth={1.6} aria-hidden />}
        <span>{children}</span>
        {chevron && <HugeiconsIcon icon={ArrowDown01Icon} size={14} strokeWidth={1.6} aria-hidden />}
      </button>
    )
  },
)

type MenuItem = { id: string; label: string; checked?: boolean }

/**
 * An anchored menu on desktop and an action sheet on the phone. Arrow keys move, Escape closes and
 * returns focus to the trigger, a pointer down outside closes it.
 */
function Menu({
  label,
  items,
  onPick,
  trigger,
  align = "end",
}: {
  label: string
  items: MenuItem[]
  onPick: (id: string) => void
  trigger: (p: { open: boolean; toggle: () => void; ref: RefObject<HTMLButtonElement | null>; id: string }) => ReactNode
  align?: "start" | "end"
}) {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()
  const close = useCallback(() => setOpen(false), [])

  // Closes when a pointer goes down outside both the trigger and the panel.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (![btn, panel].some((r) => r.current?.contains(t))) close()
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open, close])

  useEffect(() => {
    if (!open) return
    panel.current?.querySelector<HTMLElement>('[role^="menuitem"]')?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false)
        btn.current?.focus()
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault()
        const all = [...(panel.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])]
        const i = all.indexOf(document.activeElement as HTMLElement)
        all[(i + (e.key === "ArrowDown" ? 1 : all.length - 1)) % all.length]?.focus()
      }
    }
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <div {...stylex.props(s.wrap)}>
      {trigger({ open, toggle: () => setOpen((v) => !v), ref: btn, id })}
      {open && (
        <>
          <div aria-hidden onClick={close} {...stylex.props(s.scrim)} />
          <div ref={panel} id={id} role="menu" aria-label={label} {...stylex.props(s.panel, align === "start" ? s.start : s.end)}>
            <p aria-hidden {...stylex.props(s.sheetTitle)}>
              {label}
            </p>
            {items.map((it) => (
              <button
                key={it.id}
                type="button"
                role={it.checked === undefined ? "menuitem" : "menuitemradio"}
                aria-checked={it.checked}
                onClick={() => {
                  setOpen(false)
                  btn.current?.focus()
                  onPick(it.id)
                }}
                {...stylex.props(s.item, s.focus)}
              >
                <span {...stylex.props(s.itemText)}>
                  <span>{it.label}</span>
                </span>
                {it.checked && <HugeiconsIcon icon={Tick02Icon} size={16} strokeWidth={1.6} aria-hidden />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

const pop = stylex.keyframes({ from: { opacity: 0, transform: "translateY(-4px)" }, to: { opacity: 1, transform: "none" } })
const up = stylex.keyframes({ from: { transform: "translateY(100%)" }, to: { transform: "none" } })

const s = stylex.create({
  card: {
    position: "relative",
    boxSizing: "border-box",
    minWidth: 0,
    height: "100%",
    display: "flex",
    flexDirection: "column",
    gap: 14,
    paddingBlock: 18,
    paddingInline: { default: 20, [PHONE]: 18 },
    borderRadius: 22,
    // Opaque enough that text keeps its contrast whatever the blurred page behind it is.
    backgroundColor: "transparent",
    backgroundImage: SHEEN,
    backdropFilter: BLUR,
    WebkitBackdropFilter: BLUR,
    color: "#0E0E0C",
    fontSize: 14,
    lineHeight: 1.45,
    fontFeatureSettings: "'tnum' 1, 'ss01' 1",
    "::before": {
      content: '""',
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
  head: { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, minHeight: 38 },
  titles: { display: "grid", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 500, lineHeight: 1.3, letterSpacing: "-0.005em", color: "#0E0E0C" },
  sub: { margin: 0, fontSize: 13, color: "#6B6A64", lineHeight: 1.4 },
  focus: {
    outlineColor: "#A673EE",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },

  toolbar: { display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginTop: -4 },
  count: {
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "baseline",
    gap: 6,
    height: 40,
    paddingInline: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    fontSize: 13,
    color: "#6B6A64",
    lineHeight: "38px",
    whiteSpace: "nowrap",
  },
  countNum: { fontSize: 20, fontWeight: 300, color: "#0E0E0C" },
  phoneOnly: { display: { default: "none", [PHONE]: "inline-flex" }, marginLeft: "auto" },
  pill: {
    boxSizing: "border-box",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    height: { default: 40, [PHONE]: 44 },
    margin: 0,
    paddingBlock: 1,
    paddingInline: 16,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    backgroundColor: { default: "#FCFCFA", ":hover": "#F0EFEA" },
    color: "#0E0E0C",
    fontFamily: "inherit",
    fontWeight: "inherit",
    lineHeight: "inherit",
    fontSize: 13,
    whiteSpace: "nowrap",
    cursor: "pointer",
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
    transform: { default: null, ":active": "scale(0.97)" },
  },

  deskOnly: { display: { default: "block", [PHONE]: "none" }, overflowX: "auto" },
  table: { width: "100%", fontSize: 14, borderCollapse: "collapse" },
  th: {
    paddingTop: 1,
    paddingLeft: 1,
    textAlign: "left",
    fontWeight: 400,
    paddingBottom: 8,
    paddingRight: 12,
    color: "#6B6A64",
    whiteSpace: "nowrap",
  },
  num: { textAlign: "right", fontVariantNumeric: "tabular-nums" },
  sortBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: 4,
    minHeight: 32,
    margin: 0,
    padding: 0,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: { default: "#6B6A64", ":hover": "#0E0E0C" },
    fontFamily: "inherit",
    fontWeight: "inherit",
    lineHeight: "inherit",
    fontSize: 13,
    cursor: "pointer",
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
  },
  sortOn: { color: "#0E0E0C" },
  tr: { borderTopWidth: 1, borderTopStyle: "solid", borderTopColor: "#E8E7E1" },
  td: { height: 50, paddingTop: 1, paddingBottom: 1, paddingLeft: 1, paddingRight: 12, whiteSpace: "nowrap" },
  strong: { fontWeight: 500 },
  endCell: { textAlign: "right", paddingRight: 0, width: 44 },
  rate: { display: "inline-flex", alignItems: "center", gap: 10, justifyContent: "flex-end" },
  track: { width: 72, height: 10, borderRadius: 999, backgroundColor: "#F0EFEA", overflow: "hidden", display: "block" },
  fill: { display: "block", height: "100%", borderRadius: 999 },
  fw: (pct: number) => ({ width: `${Math.max(0, (pct - 50) * 2)}%` }),
  // Under the weak line: soft gray stripes, it needs a look. Otherwise one flat gray.
  inkStripes: { backgroundImage: "repeating-linear-gradient(90deg, #6B6A64 0 2px, #E2E1DA 2px 5px)" },
  g2: { backgroundColor: "#8C8B84" },
  rowBtn: {
    boxSizing: "border-box",
    width: 36,
    height: 36,
    display: "inline-grid",
    placeItems: "center",
    margin: 0,
    paddingBlock: 1,
    paddingInline: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    backgroundColor: { default: "transparent", ":hover": "#F0EFEA" },
    color: "#0E0E0C",
    cursor: "pointer",
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
  },
  sr: { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)" },

  phoneList: { display: { default: "none", [PHONE]: "grid" }, margin: 0, padding: 0, listStyle: "none", marginInline: -4 },
  pRow: {
    boxSizing: "border-box",
    width: "100%",
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto 16px",
    alignItems: "center",
    gap: 12,
    minHeight: 60,
    margin: 0,
    paddingBlock: 8,
    paddingInline: 4,
    borderWidth: 0,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "#E8E7E1",
    borderRadius: 0,
    backgroundColor: "transparent",
    color: "#0E0E0C",
    fontFamily: "inherit",
    fontWeight: "inherit",
    lineHeight: "inherit",
    textAlign: "left",
    fontSize: 15,
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
    transform: { default: null, ":active": "scale(0.98)" },
  },
  pName: { display: "grid", gap: 2, minWidth: 0 },
  pSub: { fontSize: 13, color: "#6B6A64" },
  pRate: { display: "grid", justifyItems: "end", gap: 6, fontVariantNumeric: "tabular-nums" },
  pTrack: { width: 64, height: 8 },
  chev: { color: "#A8A7A0" },

  // The menu: a near-white panel with one hairline under its trigger; a sheet over a scrim on the phone.
  wrap: { position: "relative", display: "inline-flex" },
  scrim: { display: { default: "none", [PHONE]: "block" }, position: "fixed", inset: 0, backgroundColor: "rgba(14, 14, 12, 0.32)", zIndex: 69 },
  panel: {
    boxSizing: "border-box",
    zIndex: 70,
    display: "grid",
    gap: 2,
    padding: 6,
    backgroundColor: "#FCFCFA",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E8E7E1",
    position: { default: "absolute", [PHONE]: "fixed" },
    top: { default: "calc(100% + 6px)", [PHONE]: "auto" },
    bottom: { default: "auto", [PHONE]: 0 },
    minWidth: { default: 240, [PHONE]: 0 },
    borderRadius: { default: "14px", [PHONE]: "28px 28px 0 0" },
    paddingBottom: { default: 6, [PHONE]: "calc(12px + env(safe-area-inset-bottom))" },
    animationName: { default: pop, [PHONE]: up },
    animationDuration: { default: "240ms", [REDUCED]: "0.01ms" },
    animationTimingFunction: "cubic-bezier(.32,.72,0,1)",
  },
  start: { left: 0, right: { default: "auto", [PHONE]: 0 } },
  end: { right: 0, left: { default: "auto", [PHONE]: 0 } },
  sheetTitle: {
    display: { default: "none", [PHONE]: "block" },
    margin: 0,
    paddingInline: 12,
    paddingTop: 10,
    paddingBottom: 6,
    fontSize: 13,
    color: "#6B6A64",
  },
  item: {
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    gap: 10,
    minHeight: { default: 40, [PHONE]: 50 },
    margin: 0,
    paddingBlock: 1,
    paddingInline: 10,
    borderWidth: 0,
    borderRadius: 10,
    backgroundColor: { default: "transparent", ":hover": "#F0EFEA", ":focus-visible": "#F0EFEA" },
    color: "#0E0E0C",
    fontFamily: "inherit",
    fontWeight: "inherit",
    lineHeight: "inherit",
    fontSize: { default: 14, [PHONE]: 16 },
    textAlign: "left",
    cursor: "pointer",
    touchAction: "manipulation",
    WebkitTapHighlightColor: "transparent",
  },
  itemText: { flexGrow: 1, display: "grid" },
})
