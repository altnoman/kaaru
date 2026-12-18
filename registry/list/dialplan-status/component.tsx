"use client"

import { useId, useState, type ReactNode } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon } from "@hugeicons/core-free-icons"

import type { ListProps } from "../_contract"

const PHONE = "@media (max-width: 860px)"

/*
 * The status accordion, folded by default: one white panel of hairline rows, each a small gray dot
 * (a gray ring when the service has an issue), the service and its state on the right, in ink when
 * something is wrong.
 */
export function List({ title, subtitle, items, action, onAction, onItemAction, defaultOpen = false }: ListProps) {
  return (
    <Accordion title={title} summary={subtitle} defaultOpen={defaultOpen}>
      <ul {...stylex.props(v.svc)}>
        {items.map((x) => {
          const ok = x.tone === undefined || x.tone === "positive"
          return (
            <li key={x.id}>
              <button type="button" onClick={() => onItemAction?.(x.id)} {...stylex.props(v.row)}>
                <span aria-hidden {...stylex.props(v.mark, !ok && v.markWarn)} />
                <span {...stylex.props(v.label)}>{x.title}</span>
                <span {...stylex.props(v.val, !ok && v.valWarn)}>{x.value ?? x.meta}</span>
              </button>
            </li>
          )
        })}
      </ul>
      {action && (
        <div {...stylex.props(v.after)}>
          <button type="button" onClick={onAction} {...stylex.props(v.text)}>
            {action}
          </button>
        </div>
      )}
    </Accordion>
  )
}

const v = stylex.create({
  svc: { display: "grid", margin: 0, padding: 0, listStyle: "none", borderRadius: 14, backgroundColor: "#FFFFFF", overflow: "hidden" },
  row: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: 10,
    minHeight: 44,
    paddingInline: 14,
    backgroundColor: { default: "transparent", ":hover": "#F4F4F3" },
    color: "#232322",
    fontFamily: "inherit",
    textAlign: "left",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: "rgba(0,0,0,0.045)",
  },
  mark: { width: 8, height: 8, borderRadius: 999, backgroundColor: "#D3D3D0", flexShrink: 0, boxSizing: "border-box" },
  markWarn: { backgroundColor: "transparent", borderWidth: 2, borderStyle: "solid", borderColor: "#6B6B68" },
  label: { fontSize: 13, flex: "1 1 auto" },
  val: { fontSize: 12, color: "#6B6B68", textAlign: "right" },
  valWarn: { color: "#232322", fontWeight: 500 },
  after: { paddingInline: 12, paddingBottom: 6 },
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

/** The frosted accordion card: its header row opens and closes the list. */
function Accordion({ title, summary, defaultOpen, children }: { title: string; summary: string; defaultOpen: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  return (
    <section aria-labelledby={`${id}-h`} {...stylex.props(a.acc)}>
      <h2 id={`${id}-h`} {...stylex.props(a.accH)}>
        <button type="button" aria-expanded={open} aria-controls={`${id}-p`} onClick={() => setOpen((v) => !v)} {...stylex.props(a.accBtn)}>
          <span {...stylex.props(a.accTitles)}>
            <span {...stylex.props(a.accTitle)}>{title}</span>
            <span {...stylex.props(a.accSub)}>{summary}</span>
          </span>
          <span aria-hidden {...stylex.props(a.chev, open && a.chevOpen)}>
            <HugeiconsIcon icon={ArrowDown01Icon} size={18} strokeWidth={1.6} />
          </span>
        </button>
      </h2>
      <div id={`${id}-p`} hidden={!open} {...stylex.props(a.accBody, !open && a.accBodyClosed)}>
        {children}
      </div>
    </section>
  )
}

const a = stylex.create({
  acc: { borderRadius: 20, backgroundColor: "rgba(255,255,255,0.62)", backdropFilter: "blur(24px)", WebkitBackdropFilter: "blur(24px)", minWidth: 0, width: "100%", color: "#232322" },
  accH: { margin: 0, fontSize: "inherit", fontWeight: "inherit" },
  accBtn: {
    appearance: "none",
    borderWidth: 0,
    cursor: "pointer",
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    minHeight: 72,
    paddingInline: { default: 20, [PHONE]: 16 },
    paddingBlock: 14,
    backgroundColor: "transparent",
    color: "#232322",
    fontFamily: "inherit",
    textAlign: "left",
    borderRadius: 20,
  },
  accTitles: { display: "grid", gap: 3, minWidth: 0 },
  accTitle: { fontSize: { default: 16, [PHONE]: 18 }, fontWeight: { default: 400, [PHONE]: 500 } },
  accSub: { fontSize: { default: 12, [PHONE]: 13 }, color: "#6B6B68" },
  chev: { display: "grid", placeItems: "center", width: 32, height: 32, borderRadius: 999, color: "#6B6B68", transitionProperty: "transform", transitionDuration: "220ms", flexShrink: 0 },
  chevOpen: { transform: "rotate(180deg)" },
  accBodyClosed: { display: "none" },
  accBody: { paddingInline: 8, paddingBottom: 8, display: "grid", gap: 10 },
})
