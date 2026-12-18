"use client"

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon } from "@hugeicons/core-free-icons"

import type { FlowProps, FlowSource } from "../_contract"

const PHONE = "@media (max-width: 860px)"

type Row = { id: string; name: string; value: number; rate: number; counts: number[]; more?: number }
type Band = { y0: number; h: number }
type Link = { c: number; stage: 0 | 1 | 2; a: Band; b: Band; xa: number; xb: number; o?: 0 | 1 }
type Pool = { id: string; label: string; ch: number; idle: boolean; y0: number; h: number }

const LAYOUT = {
  desk: { h: 410, label: 180, out: 162, thick: 210, minRow: 19, gap: 3, nodeGap: 44 },
  phone: { h: 300, label: 122, out: 92, thick: 132, minRow: 44, gap: 2, nodeGap: 30 },
} as const
type Layout = (typeof LAYOUT)[keyof typeof LAYOUT]

const int = new Intl.NumberFormat("en-US")
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 })
const fmtInt = (n: number) => int.format(Math.round(n))
const fmtPct = (n: number) => `${n.toFixed(1)}%`

const toRow = (s: FlowSource): Row => ({ id: s.id, name: s.label, value: s.value, rate: s.rate, counts: s.counts ?? [] })

/** Sums a run of rows into one: counts add up, the rate is weighted by volume. */
function total(list: Row[], name: string): Row {
  const value = list.reduce((t, c) => t + c.value, 0)
  const n = Math.max(0, ...list.map((c) => c.counts.length))
  return {
    id: `__${name}`,
    name,
    value,
    counts: Array.from({ length: n }, (_, k) => list.reduce((t, c) => t + (c.counts[k] ?? 0), 0)),
    rate: value ? list.reduce((t, c) => t + c.rate * c.value, 0) / value : 0,
    more: list.length,
  }
}

/** Each source's slice in the sunset, from rose (most volume) to tangerine. */
function segColor(j: number, n: number) {
  const f = n > 1 ? j / (n - 1) : 0
  const stops: [number, number[]][] = [
    [0, [0xe0, 0x43, 0x8f]],
    [0.55, [0xf2, 0x55, 0x6a]],
    [1, [0xf7, 0x71, 0x2b]],
  ]
  const k = f <= 0.55 ? 0 : 1
  const [a, ca] = stops[k]
  const [b, cb] = stops[k + 1]
  const u = (f - a) / (b - a)
  return `rgb(${ca.map((v, i) => Math.round(v + (cb[i] - v) * u)).join(",")})`
}

/** A small seeded random, so the weave is the same on the server and in the browser. */
function rng(seed: number) {
  let t = seed >>> 0
  return () => {
    t = (t + 0x6d2b79f5) >>> 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

/** Lays the loom out: source bands on the left, pool heddles in the middle, outcomes on the right. */
function weave(list: Row[], pools: FlowProps["pools"], w: number, L: Layout) {
  const sum = list.reduce((t, c) => t + c.value, 0) || 1
  const k = L.thick / sum

  let rowH = list.map((c) => Math.max(c.value * k, L.minRow))
  let used = rowH.reduce((t, h) => t + h, 0) + L.gap * (list.length - 1)
  if (used > L.h - 12) {
    const f = (L.h - 12 - L.gap * (list.length - 1)) / (used - L.gap * (list.length - 1))
    rowH = rowH.map((h) => h * f)
    used = L.h - 12
  }
  let y = Math.max(8, (L.h - used) / 2)
  const rows = list.map((c, i) => {
    const mid = y + rowH[i] / 2
    y += rowH[i] + L.gap
    return { mid, rowH: rowH[i], band: { y0: mid - (c.value * k) / 2, h: c.value * k } }
  })

  // Middle: the carrying heddles split every band by their share; idle ones hang below.
  const carry = pools.filter((p) => !p.idle)
  const idle = pools.filter((p) => p.idle)
  const carrySum = carry.reduce((t, p) => t + p.size, 0) || 1
  const shares = carry.map((p) => p.size / carrySum)
  const idleH = 12
  const stack = L.thick + idle.length * idleH + L.nodeGap * (pools.length - 1)
  let at = (L.h - stack) / 2
  const xs = Math.round(w * 0.56)
  const nodes: Pool[] = []
  carry.forEach((p, i) => {
    const h = L.thick * shares[i]
    nodes.push({ id: p.id, label: p.label, ch: p.size, idle: false, y0: at, h })
    at += h + L.nodeGap
  })
  idle.forEach((p) => {
    nodes.push({ id: p.id, label: p.label, ch: p.size, idle: true, y0: at, h: idleH })
    at += idleH + L.nodeGap
  })

  // Right: answered over not answered.
  const ans = list.map((c) => c.value * (c.rate / 100) * k)
  const ansH = ans.reduce((t, h) => t + h, 0)
  const noH = L.thick - ansH
  const oTop = (L.h - (ansH + noH + L.nodeGap)) / 2
  const xo = w - L.out
  const outs = [
    { id: "good", y0: oTop, h: ansH },
    { id: "bad", y0: oTop + ansH + L.nodeGap, h: noH },
  ]

  const links: Link[] = []
  const cursorIn = nodes.filter((n) => !n.idle).map((n) => n.y0)
  const xl = L.label
  list.forEach((_, i) => {
    const t = rows[i].band.h
    let a = rows[i].band.y0
    shares.forEach((sh, p) => {
      const h = t * sh
      links.push({ c: i, stage: 0, xa: xl, xb: xs, a: { y0: a, h }, b: { y0: cursorIn[p], h } })
      a += h
      cursorIn[p] += h
    })
  })
  const cursorOut = nodes.filter((n) => !n.idle).map((n) => n.y0)
  const cursorEnd = [outs[0].y0, outs[1].y0]
  for (const o of [0, 1] as const) {
    shares.forEach((share, p) => {
      list.forEach((_, i) => {
        const h = (o === 0 ? ans[i] : rows[i].band.h - ans[i]) * share
        links.push({ c: i, stage: 1, xa: xs, xb: xo, a: { y0: cursorOut[p], h }, b: { y0: cursorEnd[o], h }, o })
        cursorOut[p] += h
        cursorEnd[o] += h
      })
    })
  }
  // Past the outcome bars the threads leave the loom: answered ones turn emerald and run to the edge;
  // the rest stay warm, fray and stop partway. Both fade.
  const tails: Link[] = links
    .filter((l) => l.stage === 1)
    .map((l) => {
      const node = outs[l.o ?? 0]
      const mid = node.y0 + node.h / 2
      const fan = l.o === 1 ? 1.9 : 1.45
      const end = l.o === 1 ? xo + (w - xo) * 0.6 : w
      return { c: l.c, stage: 2, o: l.o, xa: xo + 4, xb: end, a: l.b, b: { y0: mid + (l.b.y0 - mid) * fan, h: l.b.h * fan } }
    })
  return { rows, pools: nodes, outs, links: [...links, ...tails], xs, xo }
}

/** The fine threads of one link: a few per pixel of band, each with its own slight sway. */
function threads(l: Link, seed: number) {
  const n = Math.max(1, Math.round(l.a.h / 1.8))
  const rand = rng(seed)
  const dx = (l.xb - l.xa) * 0.5
  return Array.from({ length: n }, (_, j) => {
    const ya = l.a.y0 + ((j + 0.5) * l.a.h) / n
    const yb = l.b.y0 + ((j + 0.5) * l.b.h) / n
    const s1 = (rand() - 0.5) * dx * 0.24
    const s2 = (rand() - 0.5) * dx * 0.24
    return `M${l.xa} ${ya.toFixed(1)}C${(l.xa + dx + s1).toFixed(1)} ${(ya + (rand() - 0.5) * 3).toFixed(1)} ${(l.xb - dx + s2).toFixed(1)} ${(yb + (rand() - 0.5) * 3).toFixed(1)} ${l.xb} ${yb.toFixed(1)}`
  })
}

/** The center line of a link, wide and invisible: what the pointer picks. */
function spine(l: Link) {
  const dx = (l.xb - l.xa) * 0.5
  const ya = l.a.y0 + l.a.h / 2
  const yb = l.b.y0 + l.b.h / 2
  return `M${l.xa} ${ya}C${l.xa + dx} ${ya} ${l.xb - dx} ${yb} ${l.xb} ${yb}`
}

/*
 * The routing loom: traffic drawn as a weave. Each source is a band of fine threads as thick as its
 * volume; the threads run through the pool heddles (the idle one hanging below) and end where the
 * traffic ended, answered or not. Dots are calls in flight. Picking a source (its label, its threads
 * or the arrow keys) pulls its threads to the front and fills the facts row below, where every count
 * carries a thin bar split by source and the rate reads on a half ring. Blended into the canvas over
 * faint warp lines, with no card.
 */
export function Flow({
  title,
  sources,
  pools,
  poolUnit = "ch",
  sourceLabel,
  valueLabel,
  valueNote,
  rateLabel,
  outcomes,
  counts = [],
  idleAction,
  onIdleAction,
  onSelect,
  onOpen,
  onMore,
}: FlowProps) {
  const uid = useId().replace(/:/g, "")
  const box = useRef<HTMLDivElement>(null)
  const labels = useRef<(HTMLButtonElement | null)[]>([])
  const [w, setW] = useState(0)
  const [phone, setPhone] = useState(false)
  const [still, setStill] = useState(false)
  const [sel, setSel] = useState<number | null>(null)
  const [hot, setHot] = useState<number | null>(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)))
    ro.observe(el)
    const mq = window.matchMedia("(max-width: 860px)")
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => {
      setPhone(mq.matches)
      setStill(rm.matches)
    }
    sync()
    mq.addEventListener("change", sync)
    rm.addEventListener("change", sync)
    return () => {
      ro.disconnect()
      mq.removeEventListener("change", sync)
      rm.removeEventListener("change", sync)
    }
  }, [])

  const ROWS = useMemo(() => sources.map(toRow).sort((a, b) => b.value - a.value), [sources])
  const TOTAL = useMemo(() => total(ROWS, "All"), [ROWS])
  const noun = sourceLabel.toLowerCase()
  const L = phone ? LAYOUT.phone : LAYOUT.desk
  /** On the phone the long tail folds into one row that leads to the full list. */
  const list = useMemo(() => (phone && ROWS.length > 6 ? [...ROWS.slice(0, 5), total(ROWS.slice(5), `${ROWS.length - 5} more`)] : ROWS), [phone, ROWS])
  const pickable = (i: number) => list[i] !== undefined && list[i].more === undefined
  const loom = useMemo(() => (w > 0 && list.length ? weave(list, pools, w, L) : null), [list, pools, w, L])
  const paths = useMemo(() => (loom ? loom.links.map((l, i) => ({ l, d: threads(l, i * 977 + 13) })) : []), [loom])

  /** Calls in flight: a seeded handful of threads, each with a dot that runs it end to end. */
  const flights = useMemo(() => {
    if (!loom) return []
    const rand = rng(7)
    const out: { c: number; d: string; dur: number; begin: number }[] = []
    paths.forEach(({ l, d }) => {
      if (l.stage === 2) return
      const want = Math.min(4, Math.round(l.a.h / 9))
      for (let j = 0; j < want; j++) {
        out.push({ c: l.c, d: d[Math.floor(rand() * d.length)], dur: 2.4 + rand() * 2.4, begin: -rand() * 4 })
      }
    })
    return out
  }, [loom, paths])

  const focus = hot ?? sel
  const picked = sel !== null && pickable(sel) ? list[sel] : null
  const shown = picked ?? TOTAL
  const lit = focus !== null && pickable(focus) ? list[focus].name : null

  const pick = (i: number | null) => {
    setSel(i)
    onSelect?.(i === null ? null : list[i].id)
  }
  const toggle = (i: number) => {
    if (!pickable(i)) {
      onMore?.()
      return
    }
    pick(sel === i ? null : i)
  }

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0
    if (step) {
      e.preventDefault()
      const n = (i + step + list.length) % list.length
      labels.current[n]?.focus()
      if (pickable(n)) pick(n)
    } else if (e.key === "Escape" && sel !== null) {
      e.preventDefault()
      pick(null)
    }
  }

  const ended = (o: 0 | 1) => {
    const c = focus !== null && list[focus] ? list[focus] : TOTAL
    const a = c.value * (c.rate / 100)
    return o === 0 ? { n: a, pct: c.rate } : { n: c.value - a, pct: 100 - c.rate }
  }

  const carrying = pools.filter((p) => !p.idle)
  const idlePools = pools.filter((p) => p.idle)
  const metrics = [
    ...counts.map((m, k) => ({ key: `c${k}`, label: m.label, note: m.note ?? "", get: (r: Row) => r.counts[k] ?? 0, deskOnly: false })),
    { key: "value", label: valueLabel, note: valueNote ?? "", get: (r: Row) => r.value, deskOnly: true },
  ]

  return (
    <section aria-labelledby={`${uid}-h`} {...stylex.props(s.root)}>
      <h2 id={`${uid}-h`} {...stylex.props(s.srOnly)}>
        {title}
      </h2>
      <p {...stylex.props(s.srOnly)}>
        {fmtInt(TOTAL.value)} {valueLabel.toLowerCase()} from {ROWS.length} sources.{" "}
        {carrying.map((p) => `${fmtInt(p.size)} ${p.label.toLowerCase()}`).join(" and ")} carry them
        {idlePools.length ? `; ${idlePools.map((p) => `${fmtInt(p.size)} ${p.label.toLowerCase()}`).join(", ")}` : ""}.{" "}
        {fmtPct(TOTAL.rate)} {outcomes.good.toLowerCase()}.
      </p>

      <div ref={box} {...stylex.props(s.stage)} style={{ height: L.h }}>
        <div aria-hidden {...stylex.props(s.warp)} style={loom ? { left: L.label } : undefined} />
        {loom && (
          <svg aria-hidden width={w} height={L.h} viewBox={`0 0 ${w} ${L.h}`} {...stylex.props(s.svg)}>
            <defs>
              <linearGradient id={`${uid}-g`} gradientUnits="userSpaceOnUse" x1={L.label} y1="0" x2={loom.xo} y2="0">
                <stop offset="0" stopColor="#E0438F" />
                <stop offset="0.55" stopColor="#F2556A" />
                <stop offset="1" stopColor="#F7712B" />
              </linearGradient>
              <linearGradient id={`${uid}-l`} gradientUnits="userSpaceOnUse" x1={loom.xs} y1="0" x2={loom.xs + 70} y2="0">
                <stop offset="0" stopColor="#E0438F" stopOpacity="0.45" />
                <stop offset="1" stopColor="#E0438F" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`${uid}-t`} gradientUnits="userSpaceOnUse" x1={loom.xo} y1="0" x2={w} y2="0">
                <stop offset="0" stopColor="#16B07E" />
                <stop offset="0.55" stopColor="#16B07E" stopOpacity="0.7" />
                <stop offset="1" stopColor="#16B07E" stopOpacity="0" />
              </linearGradient>
              <linearGradient id={`${uid}-m`} gradientUnits="userSpaceOnUse" x1={loom.xo} y1="0" x2={loom.xo + (w - loom.xo) * 0.6} y2="0">
                <stop offset="0" stopColor="#F2556A" />
                <stop offset="1" stopColor="#F2556A" stopOpacity="0" />
              </linearGradient>
            </defs>

            {list.map((_, c) => (
              <g key={c} {...stylex.props(s.weft, focus !== null && (focus === c ? s.weftOn : s.weftOff))} stroke={`url(#${uid}-g)`}>
                {paths
                  .filter((p) => p.l.c === c)
                  .map((p, i) =>
                    p.d.map((d, j) => (
                      <path
                        key={`${i}-${j}`}
                        d={d}
                        stroke={p.l.stage === 2 ? `url(#${uid}-${p.l.o === 1 ? "m" : "t"})` : undefined}
                        strokeDasharray={p.l.stage === 2 && p.l.o === 1 ? "3 2" : undefined}
                      />
                    )),
                  )}
              </g>
            ))}

            {/* The idle heddles' loose ends: a few unwoven threads that droop and fade out. */}
            {loom.pools
              .filter((p) => p.idle)
              .map((p) =>
                [0, 1, 2, 3, 4, 5].map((j) => {
                  const x = loom.xs + 4
                  const y0 = p.y0 + 2 + j * ((p.h - 4) / 5)
                  const len = 30 + ((j * 7) % 4) * 9
                  const sag = 3 + j * 1.6
                  return <path key={`${p.id}-${j}`} d={`M${x} ${y0.toFixed(1)}c${len * 0.4} 0 ${len * 0.7} ${sag * 0.4} ${len} ${sag}`} stroke={`url(#${uid}-l)`} {...stylex.props(s.loose)} />
                }),
              )}

            {!still &&
              flights
                .filter((f) => focus === null || f.c === focus)
                .map((f, i) => (
                  <circle key={i} r={2.2} stroke={`url(#${uid}-g)`} strokeWidth={1.2} {...stylex.props(s.call)}>
                    <animateMotion dur={`${f.dur.toFixed(2)}s`} begin={`${f.begin.toFixed(2)}s`} repeatCount="indefinite" path={f.d} />
                  </circle>
                ))}

            {loom.pools.map((p) => (
              <rect key={p.id} x={loom.xs - 3} y={p.y0 - 3} width={7} height={p.h + 6} rx={3.5} {...stylex.props(s.heddle, p.idle && s.heddleIdle)} />
            ))}
            {loom.outs.map((o) => (
              <rect key={o.id} x={loom.xo - 2} y={o.y0 - 3} width={7} height={o.h + 6} rx={3.5} {...stylex.props(s.end)} />
            ))}

            {loom.links.map((l, i) =>
              pickable(l.c) ? (
                <path
                  key={i}
                  d={spine(l)}
                  strokeWidth={Math.max(l.a.h, 10)}
                  {...stylex.props(s.hit)}
                  onPointerEnter={() => setHot(l.c)}
                  onPointerLeave={() => setHot(null)}
                  onClick={() => toggle(l.c)}
                />
              ) : null,
            )}
          </svg>
        )}

        {loom &&
          list.map((c, i) => {
            const r = loom.rows[i]
            return (
              <button
                key={c.id}
                ref={(el) => {
                  labels.current[i] = el
                }}
                type="button"
                aria-pressed={pickable(i) ? sel === i : undefined}
                aria-label={pickable(i) ? `${c.name}: ${fmtInt(c.value)} ${valueLabel.toLowerCase()}` : `${c.name}: see the full list`}
                onClick={() => toggle(i)}
                onKeyDown={(e) => onKey(e, i)}
                onPointerEnter={() => pickable(i) && setHot(i)}
                onPointerLeave={() => setHot(null)}
                {...stylex.props(s.label, focus !== null && (focus === i ? s.labelOn : s.labelOff))}
                style={{ top: r.mid - r.rowH / 2, height: r.rowH, width: L.label - 8 }}
              >
                <span {...stylex.props(s.labelName)}>{c.name}</span>
                <span {...stylex.props(s.labelFig)}>{compact.format(c.value)}</span>
              </button>
            )
          })}

        {loom &&
          loom.pools.map((p) => (
            <div key={p.id} {...stylex.props(s.tag, p.idle && s.tagIdle)} style={{ left: loom.xs + (p.idle ? 2 : 10), top: p.idle ? p.y0 + p.h + 4 : p.y0 - 20 }}>
              {p.idle ? (
                <button type="button" onClick={onIdleAction} aria-label={`${idleAction ?? "Open"} ${fmtInt(p.ch)} ${p.label.toLowerCase()}`} {...stylex.props(s.tagBtn)}>
                  <span>
                    {fmtInt(p.ch)} {p.label.toLowerCase()}
                  </span>
                  {idleAction && (
                    <span {...stylex.props(s.tagAct)}>
                      {idleAction}
                      <HugeiconsIcon icon={ArrowRight01Icon} size={12} strokeWidth={1.6} aria-hidden />
                    </span>
                  )}
                </button>
              ) : (
                <span>
                  {p.label} · <b {...stylex.props(s.tagFig)}>{fmtInt(p.ch)}</b> {poolUnit}
                </span>
              )}
            </div>
          ))}

        {loom &&
          loom.outs.map((o, i) => {
            const v = ended(i as 0 | 1)
            return (
              <div key={o.id} {...stylex.props(s.out)} style={{ left: loom.xo + 14, top: o.y0 + o.h / 2, maxWidth: w - loom.xo - 16 }} aria-hidden>
                <span {...stylex.props(s.outName)}>
                  {i === 0 && <i {...stylex.props(s.okDot)} />}
                  {i === 0 ? outcomes.good : outcomes.bad}
                </span>
                <span {...stylex.props(s.outFig)}>
                  {compact.format(v.n)} {!phone && <span {...stylex.props(s.outPct)}>{fmtPct(v.pct)}</span>}
                </span>
              </div>
            )
          })}
      </div>

      <div {...stylex.props(s.spec)}>
        <dl {...stylex.props(s.tiles)}>
          <div {...stylex.props(s.tile, s.tileCountry)}>
            <dt {...stylex.props(s.tileLabel)}>{sourceLabel}</dt>
            <dd {...stylex.props(s.tileValue, s.tileName)}>{picked ? picked.name : `All ${ROWS.length}`}</dd>
            <dd {...stylex.props(s.tileFoot)} aria-live="polite">
              {picked ? (
                <button type="button" onClick={() => onOpen?.(picked.id)} {...stylex.props(s.text)}>
                  {picked.name} details
                </button>
              ) : (
                <span {...stylex.props(s.hint)}>
                  Pick a {noun}
                  <span {...stylex.props(s.hintMore)}> to follow its calls</span>
                </span>
              )}
            </dd>
          </div>
          {metrics.map((m) => {
            const all = m.get(TOTAL) || 1
            const share = (m.get(shown) / all) * 100
            return (
              <div key={m.key} {...stylex.props(s.tile, m.deskOnly && s.deskOnly)}>
                <dt {...stylex.props(s.tileLabel)}>{m.label}</dt>
                <dd {...stylex.props(s.tileValue)}>{fmtInt(m.get(shown))}</dd>
                <dd aria-hidden {...stylex.props(s.split)}>
                  {ROWS.map((c, j) => (
                    <span
                      key={c.id}
                      onPointerEnter={(e) => e.pointerType === "mouse" && !phone && setHot(list.findIndex((r) => r.id === c.id))}
                      onPointerLeave={(e) => e.pointerType === "mouse" && !phone && setHot(null)}
                      onClick={() => !phone && toggle(list.findIndex((r) => r.id === c.id))}
                      {...stylex.props(s.seg, lit !== null && lit !== c.name && s.segDim)}
                      style={{ flexGrow: m.get(c), backgroundColor: segColor(j, ROWS.length) }}
                    />
                  ))}
                </dd>
                <dd {...stylex.props(s.tileCap)}>{picked ? `${fmtPct(share)} of all` : m.note}</dd>
              </div>
            )
          })}
          <div {...stylex.props(s.tile, s.tileAsr)}>
            <dt {...stylex.props(s.tileLabel)}>{rateLabel}</dt>
            <dd {...stylex.props(s.tileValue, s.asrFig)}>
              {Math.round(shown.rate)}
              <span {...stylex.props(s.arcUnit)}>%</span>
            </dd>
            <dd {...stylex.props(s.arcBox)}>
              <svg viewBox="0 0 120 66" role="img" aria-label={`${rateLabel}, ${picked ? picked.name : "all"}: ${fmtPct(shown.rate)}`} {...stylex.props(s.arc)}>
                <defs>
                  <linearGradient id={`${uid}-a`} gradientUnits="userSpaceOnUse" x1="10" y1="0" x2="110" y2="0">
                    <stop offset="0" stopColor="#E0438F" />
                    <stop offset="0.55" stopColor="#F2556A" />
                    <stop offset="1" stopColor="#F7712B" />
                  </linearGradient>
                </defs>
                <path d="M10 60 A50 50 0 0 1 110 60" pathLength={100} fill="none" stroke="#FDE3D3" strokeWidth="9" strokeLinecap="round" />
                <path d="M10 60 A50 50 0 0 1 110 60" pathLength={100} fill="none" stroke={`url(#${uid}-a)`} strokeWidth="9" strokeLinecap="round" strokeDasharray={`${shown.rate} 100`} {...stylex.props(s.arcFill)} />
              </svg>
            </dd>
          </div>
        </dl>
        <div {...stylex.props(s.more)} aria-live="polite">
          {picked ? (
            <button type="button" onClick={() => onOpen?.(picked.id)} {...stylex.props(s.text)}>
              {picked.name} details
            </button>
          ) : (
            <span {...stylex.props(s.hint)}>Tap a {noun} to follow its calls</span>
          )}
        </div>
      </div>
    </section>
  )
}

const s = stylex.create({
  root: { position: "relative", zIndex: 0, display: "grid", gap: { default: 10, [PHONE]: 6 }, minWidth: 0, color: "#232322" },
  srOnly: { position: "absolute", width: 1, height: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" },
  stage: { position: "relative", minWidth: 0 },
  warp: {
    position: "absolute",
    top: 0,
    bottom: 0,
    right: 0,
    left: 0,
    pointerEvents: "none",
    backgroundImage: "repeating-linear-gradient(90deg, rgba(35,35,34,0.06) 0 1px, transparent 1px 9px)",
    maskImage: "linear-gradient(180deg, transparent, #000 18%, #000 82%, transparent)",
  },
  svg: { position: "absolute", inset: 0, overflow: "visible" },
  weft: { fill: "none", strokeWidth: 0.9, opacity: 0.78, transitionProperty: "opacity", transitionDuration: "220ms", pointerEvents: "none" },
  weftOn: { opacity: 1, strokeWidth: 1.1 },
  weftOff: { opacity: 0.12 },
  loose: { fill: "none", strokeWidth: 0.9, strokeLinecap: "round" },
  call: { fill: "#FFFFFF" },
  heddle: { fill: "#FFFFFF" },
  heddleIdle: { fill: "rgba(255,255,255,0.6)" },
  end: { fill: "#FFFFFF" },
  hit: { fill: "none", stroke: "transparent", cursor: "pointer", pointerEvents: "stroke" },

  label: {
    position: "absolute",
    left: 0,
    display: "flex",
    alignItems: { default: "center", [PHONE]: "flex-start" },
    flexDirection: { default: "row", [PHONE]: "column" },
    justifyContent: { default: "space-between", [PHONE]: "center" },
    gap: { default: 8, [PHONE]: 3 },
    paddingInline: 6,
    borderWidth: 0,
    borderRadius: 8,
    backgroundColor: { default: "transparent", ":hover": "rgba(255,255,255,0.7)" },
    color: "#232322",
    fontFamily: "inherit",
    fontSize: { default: 12, [PHONE]: 13 },
    lineHeight: 1,
    textAlign: "left",
    cursor: "pointer",
    transitionProperty: "opacity, background-color",
    transitionDuration: "140ms",
  },
  labelOn: { backgroundColor: "#FFFFFF", fontWeight: 500 },
  labelOff: { opacity: 0.45 },
  labelName: { minWidth: 0, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  labelFig: { flexShrink: 0, color: "#6B6B68", fontVariantNumeric: "tabular-nums", fontSize: { default: null, [PHONE]: 12 } },

  tag: {
    position: "absolute",
    display: "inline-flex",
    alignItems: "center",
    height: 22,
    paddingInline: 8,
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.82)",
    backdropFilter: "blur(10px)",
    fontSize: 11,
    color: "#6B6B68",
    whiteSpace: "nowrap",
    pointerEvents: "auto",
  },
  tagIdle: { backgroundColor: "transparent", backdropFilter: "none", paddingInline: 0 },
  tagFig: { fontWeight: 500, color: "#232322", fontVariantNumeric: "tabular-nums" },
  tagBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    borderWidth: 0,
    padding: 0,
    backgroundColor: "transparent",
    fontFamily: "inherit",
    fontSize: 11,
    color: "#6B6B68",
    cursor: "pointer",
    whiteSpace: "nowrap",
    minHeight: { default: null, [PHONE]: 44 },
  },
  tagAct: {
    display: "inline-flex",
    alignItems: "center",
    gap: 2,
    height: 20,
    paddingInline: 8,
    borderRadius: 999,
    backgroundColor: { default: "rgba(255,255,255,0.7)", ":hover": "#FFFFFF" },
    color: "#232322",
    fontWeight: 500,
    transitionProperty: "background-color",
    transitionDuration: "140ms",
  },

  out: {
    position: "absolute",
    display: "grid",
    gap: 3,
    paddingBlock: { default: 8, [PHONE]: 6 },
    paddingInline: { default: 12, [PHONE]: 8 },
    borderRadius: { default: 14, [PHONE]: 12 },
    backgroundColor: "rgba(255,255,255,0.8)",
    backdropFilter: "blur(12px)",
    transform: "translateY(-50%)",
    pointerEvents: "none",
  },
  outName: { display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#6B6B68", whiteSpace: "nowrap" },
  okDot: { width: 7, height: 7, borderRadius: 999, backgroundColor: "#16B07E", flexShrink: 0 },
  outFig: { fontSize: { default: 20, [PHONE]: 16 }, fontWeight: 300, letterSpacing: "-0.02em", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" },
  outPct: { fontSize: 11, color: "#6B6B68", letterSpacing: 0 },

  spec: { display: "grid", gap: { default: 6, [PHONE]: 2 } },
  tiles: {
    display: "grid",
    gridTemplateColumns: {
      default: "minmax(0, 1.5fr) repeat(3, minmax(0, 1fr)) minmax(0, 1.1fr)",
      "@media (max-width: 1180px)": "minmax(0, 1.25fr) repeat(3, minmax(0, 1fr)) minmax(0, 1fr)",
      [PHONE]: "repeat(3, minmax(0, 1fr))",
    },
    gap: { default: 10, "@media (max-width: 1180px)": 8 },
    margin: 0,
  },
  tile: {
    display: "grid",
    gridTemplateColumns: "minmax(0, 1fr) auto",
    gridTemplateAreas: {
      default: '"label cap" "value value" "bar bar"',
      "@media (max-width: 1180px)": '"label label" "value value" "bar bar"',
    },
    alignItems: "baseline",
    columnGap: 8,
    rowGap: 4,
    minWidth: 0,
    margin: 0,
    paddingBlock: 10,
    paddingInline: { default: 14, "@media (max-width: 1180px)": 12 },
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.62)",
    backdropFilter: "blur(14px)",
  },
  tileCountry: {
    gridTemplateAreas: { default: '"label label" "value value" "bar bar"', "@media (max-width: 1180px)": '"label label" "value value" "bar bar"' },
    display: { default: "grid", [PHONE]: "none" },
  },
  deskOnly: { display: { default: "grid", [PHONE]: "none" } },
  tileLabel: { gridArea: "label", fontSize: 12, color: "#6B6B68", whiteSpace: "nowrap" },
  tileValue: {
    gridArea: "value",
    margin: 0,
    fontSize: { default: 20, [PHONE]: 18 },
    fontWeight: 300,
    letterSpacing: "-0.02em",
    lineHeight: 1.15,
    fontVariantNumeric: "tabular-nums",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  tileName: { fontWeight: 400 },
  tileFoot: { gridArea: "bar", margin: 0, minWidth: 0, minHeight: 16, display: "flex", alignItems: "center" },
  tileCap: {
    gridArea: "cap",
    margin: 0,
    fontSize: 11,
    color: "#6B6B68",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
    minWidth: 0,
    display: { default: null, "@media (max-width: 1180px)": "none" },
  },
  split: { gridArea: "bar", margin: 0, alignSelf: "center", display: "flex", gap: 2, height: 5, marginTop: 4, minWidth: 0 },
  seg: {
    flexBasis: 0,
    minWidth: 2,
    borderRadius: 3,
    cursor: { default: "pointer", [PHONE]: "default" },
    transitionProperty: "opacity",
    transitionDuration: "140ms",
  },
  segDim: { opacity: 0.2 },
  tileAsr: {
    gridTemplateAreas: { default: '"label arc" "value arc"', "@media (max-width: 1180px)": '"label arc" "value arc"' },
    alignItems: "start",
  },
  asrFig: { alignSelf: "end" },
  arcBox: { gridArea: "arc", margin: 0, alignSelf: "center", display: "grid" },
  arc: { width: { default: 76, "@media (max-width: 1180px)": 40, [PHONE]: 44 }, height: "auto", display: "block" },
  arcFill: { transitionProperty: "stroke-dasharray", transitionDuration: "220ms" },
  arcUnit: { fontSize: 12, marginLeft: 1, color: "#6B6B68" },
  more: { display: { default: "none", [PHONE]: "flex" }, alignItems: "center", minHeight: 44 },
  hint: { fontSize: 12, color: "#6B6B68", whiteSpace: "nowrap" },
  hintMore: { display: { default: null, "@media (max-width: 1180px)": "none" } },
  text: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    padding: 0,
    cursor: "pointer",
    color: "#232322",
    fontFamily: "inherit",
    fontSize: { default: 13, [PHONE]: 14 },
    textDecorationLine: "underline",
    textDecorationColor: { default: "#A6A6A2", ":hover": "#232322" },
    textUnderlineOffset: "3px",
    whiteSpace: "nowrap",
    minHeight: { default: 24, [PHONE]: 44 },
  },
})
