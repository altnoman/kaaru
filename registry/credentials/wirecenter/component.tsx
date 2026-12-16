"use client"

import { useEffect, useId, useRef, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { Copy01Icon, MoreHorizontalIcon } from "@hugeicons/core-free-icons"

import type { Credential, CredentialsProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/**
 * Plain rows on a white card, hairlines between: a small gray label over the value. A key is set in
 * mono with a round frosted copy button, a secret shows its mask behind a ⋯ menu, and a setting reads
 * as plain text, with a frosted pill when it is managed elsewhere.
 */
export function Credentials({ title, subtitle, items, secretOptions, onCopy, onSecretOption, onAction }: CredentialsProps) {
  const [copied, setCopied] = useState<string | null>(null)
  const copy = async (x: Credential) => {
    try {
      await navigator.clipboard.writeText(x.value)
      setCopied(x.id)
      window.setTimeout(() => setCopied((c) => (c === x.id ? null : c)), 1600)
      onCopy?.(x.id)
    } catch {
      /* Copy by selecting the value. */
    }
  }
  return (
    <section {...stylex.props(s.card)}>
      <header {...stylex.props(s.head)}>
        <h2 {...stylex.props(s.title)}>{title}</h2>
        <p {...stylex.props(s.lede)}>{subtitle}</p>
      </header>
      <dl {...stylex.props(d.list)}>
        {items.map((it) => (
          <div key={it.id} {...stylex.props(d.row)}>
            <dt {...stylex.props(d.dt)}>
              {it.label}
              {it.badge && <span {...stylex.props(d.badge)}> · {it.badge}</span>}
            </dt>
            <dd {...stylex.props(d.dd)}>
              <span {...stylex.props(d.texts)}>
                <span {...stylex.props(d.value, it.kind !== "setting" && d.mono)}>{it.value}</span>
                {it.note && <span {...stylex.props(d.note)}>{it.note}</span>}
              </span>
              {it.kind === "key" && (
                <button type="button" aria-label={copied === it.id ? `${it.label} copied` : `Copy ${it.label}`} title={`Copy ${it.label}`} onClick={() => copy(it)} {...stylex.props(d.copy)}>
                  <HugeiconsIcon icon={Copy01Icon} size={16} strokeWidth={1.6} aria-hidden />
                </button>
              )}
              {it.kind === "secret" && secretOptions && secretOptions.length > 0 && (
                <RowMenu label={`Options for ${it.label}`} options={secretOptions} onPick={(o) => onSecretOption?.(it.id, o)} />
              )}
              {it.kind === "setting" && it.action && (
                <button type="button" onClick={() => onAction?.(it.id)} {...stylex.props(d.open)}>
                  {it.action}
                </button>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <span role="status" aria-live="polite" {...stylex.props(d.sr)}>
        {copied ? "Copied" : ""}
      </span>
    </section>
  )
}

const s = stylex.create({
  card: {
    boxSizing: "border-box",
    position: "relative",
    display: "flex",
    flexDirection: "column",
    gap: 16,
    minWidth: 0,
    width: "100%",
    padding: { default: 20, [PHONE]: 18 },
    borderRadius: { default: 28, [PHONE]: 22 },
    isolation: "isolate",
    backdropFilter: "blur(32px)",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E0E5E1",
    color: "#10161A",
  },
  head: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  title: { margin: 0, fontSize: 15, fontWeight: 600, lineHeight: 1.3, color: "#10161A", letterSpacing: "-0.005em" },
  lede: { margin: 0, fontSize: 13, lineHeight: 1.4, color: "#535C57" },
})

const d = stylex.create({
  list: { display: "flex", flexDirection: "column", margin: 0 },
  row: {
    display: "flex",
    flexDirection: "column",
    gap: 4,
    paddingBlock: 10,
    borderBottomWidth: { default: 1, ":last-child": 0 },
    borderBottomStyle: "solid",
    borderBottomColor: "#ECEFEC",
  },
  dt: { fontSize: 12, color: "#535C57" },
  badge: { color: "#10161A", fontWeight: 600 },
  dd: { margin: 0, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, minWidth: 0 },
  texts: { display: "flex", flexDirection: "column", gap: 2, minWidth: 0 },
  value: { fontSize: 14, fontWeight: 500, minWidth: 0, overflowWrap: "anywhere" },
  mono: { fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace', fontSize: 13 },
  note: { fontSize: 12, color: "#535C57" },
  copy: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    width: 36,
    height: 36,
    padding: 0,
    flexShrink: 0,
    position: "relative",
    borderRadius: 999,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: { default: "rgba(16,22,26,.05)", ":hover": "rgba(16,22,26,.09)" },
    backdropFilter: "blur(20px)",
    color: "#10161A",
    outline: { ":focus-visible": "2px solid #10161A" },
    outlineOffset: 2,
    "::after": { content: '""', position: "absolute", inset: -4 },
  },
  open: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    minHeight: 36,
    paddingInline: 14,
    borderRadius: 999,
    fontFamily: "inherit",
    lineHeight: "inherit",
    fontSize: 13,
    fontWeight: 600,
    color: "#10161A",
    flexShrink: 0,
    backgroundColor: { default: "rgba(16,22,26,.05)", ":hover": "rgba(16,22,26,.09)" },
    backdropFilter: "blur(20px)",
    outline: { ":focus-visible": "2px solid #10161A" },
    outlineOffset: 2,
  },
  sr: { position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0,0,0,0)", whiteSpace: "nowrap" },
})

/* ── ⋯ menu: a round light button that drops a white panel with one hairline ── */
type MenuOption = { id: string; label: string; detail?: string }

function RowMenu({ label, options, onPick }: { label: string; options: MenuOption[]; onPick: (optionId: string) => void }) {
  const [open, setOpen] = useState(false)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node
      if (!btn.current?.contains(t) && !panel.current?.contains(t)) setOpen(false)
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open])
  const toggle = () => {
    setOpen((o) => !o)
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus())
  }
  const onKey = (e: React.KeyboardEvent) => {
    const list = Array.from(panel.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
    const i = list.indexOf(document.activeElement as HTMLElement)
    if (e.key === "Escape") {
      e.stopPropagation()
      setOpen(false)
      btn.current?.focus()
    }
    if (e.key === "ArrowDown") {
      e.preventDefault()
      list[(i + 1) % list.length]?.focus()
    }
    if (e.key === "ArrowUp") {
      e.preventDefault()
      list[(i - 1 + list.length) % list.length]?.focus()
    }
  }
  return (
    <div {...stylex.props(mn.wrap)}>
      <button
        ref={btn}
        type="button"
        aria-label={label}
        title={label}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={toggle}
        {...stylex.props(mn.trigger)}
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} size={18} strokeWidth={1.6} aria-hidden />
      </button>
      {open && (
        <div ref={panel} id={id} role="menu" aria-label={label} onKeyDown={onKey} {...stylex.props(mn.panel)}>
          {options.map((it) => (
            <button
              key={it.id}
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                onPick(it.id)
                setOpen(false)
                btn.current?.focus()
              }}
              {...stylex.props(mn.item)}
            >
              <span {...stylex.props(mn.texts)}>
                <span>{it.label}</span>
                {it.detail && <span {...stylex.props(mn.detail)}>{it.detail}</span>}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const mn = stylex.create({
  wrap: { position: "relative", display: "inline-flex" },
  trigger: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    width: 32,
    height: 32,
    padding: 0,
    borderRadius: 999,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    position: "relative",
    backgroundColor: { default: "rgba(16,22,26,.05)", ":hover": "rgba(16,22,26,.09)" },
    backdropFilter: "blur(20px)",
    color: "#10161A",
    transition: "background-color 140ms, transform 140ms",
    transform: { default: null, ":active": "scale(.95)" },
    outline: { ":focus-visible": "2px solid #10161A" },
    outlineOffset: 2,
    "::after": { content: '""', position: "absolute", inset: -4 },
  },
  panel: {
    position: "absolute",
    top: "calc(100% + 6px)",
    right: 0,
    zIndex: 40,
    minWidth: 220,
    maxWidth: "min(320px, calc(100vw - 32px))",
    padding: 6,
    borderRadius: 18,
    backgroundColor: "#FFFFFF",
    backdropFilter: "blur(24px)",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "#E0E5E1",
    color: "#10161A",
    display: "flex",
    flexDirection: "column",
  },
  item: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: { default: "transparent", ":hover": "#F1F4F1", ":focus-visible": "#F1F4F1" },
    outline: { ":focus-visible": "none" },
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 44,
    paddingInline: 12,
    borderRadius: 12,
    textAlign: "left",
    fontFamily: "inherit",
    lineHeight: "inherit",
    fontSize: 14,
    color: "#10161A",
  },
  texts: { display: "flex", flexDirection: "column", gap: 1, minWidth: 0 },
  detail: { fontSize: 12, color: "#535C57" },
})
