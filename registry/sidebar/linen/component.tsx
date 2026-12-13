"use client"

import { useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowRight01Icon, Notification03Icon, Search01Icon, SidebarLeftIcon } from "@hugeicons/core-free-icons"

import type { SidebarGroup, SidebarItem, SidebarProps } from "../_contract"

const COARSE = "@media (pointer: coarse)"

/**
 * No surface of its own: the sidebar sits on the soft gray app frame. The head holds the mark, a bare
 * search button and the fold toggle. Every workspace is listed in one fixed order as a bare 32px row;
 * the one you are in opens in place and its pages hang under it on a faint guide line, the current page
 * lifted onto white with the cards' own hairline and counts faint at the row's end. Other workspaces
 * open with an arrow that shows on hover. At the foot, one filled tile holds the person and the bell,
 * split by a hairline. The toggle folds it to a 60px icon rail.
 */
export function Sidebar({
  brand,
  items,
  activeId,
  user,
  onSelect,
  groups,
  activeGroupId,
  onGroupSelect,
  search,
  onSearch,
  notifications,
  onNotifications,
}: SidebarProps) {
  const [rail, setRail] = useState(false)
  // Workspaces opened with their arrow. The one you are in is open unless folded.
  const [peek, setPeek] = useState<string[]>([])
  const [shut, setShut] = useState(false)
  const [bellHot, setBellHot] = useState(false)
  const [meHot, setMeHot] = useState(false)

  const list: SidebarGroup[] = groups?.length ? groups : []
  const current = activeGroupId ?? list[0]?.id

  const row = (item: SidebarItem, on: boolean) => (
    <button
      key={item.id}
      type="button"
      aria-current={on ? "page" : undefined}
      aria-label={rail ? (item.badge ? `${item.label}, ${item.badge}` : item.label) : undefined}
      title={item.label}
      onClick={() => onSelect?.(item.id)}
      {...stylex.props(s.focus, s.item, rail && s.itemRail, on && s.itemOn)}
    >
      <span {...stylex.props(s.navIcon)}>
        <HugeiconsIcon icon={item.icon} size={16} strokeWidth={1.6} aria-hidden />
      </span>
      {rail ? null : <span {...stylex.props(s.itemText)}>{item.label}</span>}
      {item.badge && !rail ? <span {...stylex.props(s.count)}>{item.badge}</span> : null}
    </button>
  )

  return (
    <aside id="linen-sidebar" {...stylex.props(s.side, rail && s.sideRail)}>
      {/* Head: the mark, search, and the fold toggle at the far end of the same row. */}
      <div {...stylex.props(s.head, rail && s.headRail)}>
        <span {...stylex.props(s.brand, rail && s.brandRail)} title={brand.name}>
          {brand.logo ? (
            <img src={brand.logo} alt={brand.name} width={28} height={28} {...stylex.props(s.logo)} />
          ) : rail ? null : (
            <span {...stylex.props(s.brandName)}>{brand.name}</span>
          )}
        </span>
        {search ? (
          <button type="button" onClick={onSearch} aria-label={search.label} title={search.label} {...stylex.props(s.focus, s.collapseBtn, s.find, rail && s.findRail)}>
            <HugeiconsIcon icon={Search01Icon} size={16} strokeWidth={1.6} aria-hidden />
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => setRail((v) => !v)}
          aria-controls="linen-sidebar"
          aria-expanded={!rail}
          aria-label={rail ? "Expand sidebar" : "Collapse sidebar"}
          title={rail ? "Expand sidebar" : "Collapse sidebar"}
          {...stylex.props(s.focus, s.collapseBtn)}
        >
          <HugeiconsIcon icon={SidebarLeftIcon} size={16} strokeWidth={1.6} aria-hidden />
        </button>
      </div>

      <div {...stylex.props(s.scroll)}>
        <nav aria-label="Workspaces" {...stylex.props(s.nav)}>
          {list.length
            ? list.map((g) => {
                const cur = g.id === current
                const expanded = rail ? cur : cur ? !shut : peek.includes(g.id)
                return (
                  <div key={g.id} {...stylex.props(s.navSpace)}>
                    <div {...stylex.props(stylex.defaultMarker(), s.spaceRow)}>
                      <button
                        type="button"
                        title={g.label}
                        aria-current={cur ? "true" : undefined}
                        onClick={() => onGroupSelect?.(g.id)}
                        {...stylex.props(s.focus, s.item, rail && s.itemRail, cur && s.spaceOpen, rail ? s.spaceLinkRail : s.spaceLink)}
                      >
                        <span {...stylex.props(s.navIcon)}>
                          <HugeiconsIcon icon={g.icon} size={16} strokeWidth={cur ? 2 : 1.6} aria-hidden />
                        </span>
                        {rail ? null : <span {...stylex.props(s.itemText)}>{g.label}</span>}
                      </button>
                      {/* The arrow shows on hover or focus and opens or folds the page list in place. */}
                      {rail ? null : (
                        <button
                          type="button"
                          onClick={() => (cur ? setShut((v) => !v) : setPeek((l) => (l.includes(g.id) ? l.filter((x) => x !== g.id) : [...l, g.id])))}
                          aria-expanded={expanded}
                          aria-controls={`linen-nav-${g.id}`}
                          aria-label={`${g.label} pages`}
                          {...stylex.props(s.focus, s.spaceToggle)}
                        >
                          <span {...stylex.props(s.spaceChevron, expanded && s.spaceChevronOpen)}>
                            <HugeiconsIcon icon={ArrowRight01Icon} size={14} strokeWidth={1.6} aria-hidden />
                          </span>
                        </button>
                      )}
                    </div>
                    {expanded ? (
                      <div id={`linen-nav-${g.id}`} role="group" aria-label={g.label} {...stylex.props(s.spacePages, rail && s.spacePagesRail)}>
                        {g.items.map((it) => row(it, cur && it.id === activeId))}
                      </div>
                    ) : null}
                  </div>
                )
              })
            : items.map((it) => row(it, it.id === activeId))}
        </nav>
      </div>

      <div {...stylex.props(s.foot)}>
        {/* One filled container: the profile card and the bell, split by a hairline. */}
        <div {...stylex.props(s.me, rail && s.meRail)}>
          <div title={`${user.name} · ${user.role}`} {...stylex.props(s.meBtn, rail && s.meBtnRail)}>
            <img src={user.avatar} alt={rail ? `${user.name}, ${user.role}` : ""} width={30} height={30} {...stylex.props(s.avatar)} />
            {rail ? null : (
              <span {...stylex.props(s.meText)}>
                <span {...stylex.props(s.meName)}>{user.name}</span>
                <span {...stylex.props(s.meRole)}>{user.role}</span>
              </span>
            )}
          </div>
          {notifications ? (
            <>
              <span aria-hidden {...stylex.props(s.meRule, rail && s.meRuleRail, meHot && s.meRuleOff)} />
              <button
                type="button"
                onClick={onNotifications}
                onPointerEnter={() => {
                  setMeHot(true)
                  setBellHot(true)
                }}
                onPointerLeave={() => {
                  setMeHot(false)
                  setBellHot(false)
                }}
                aria-label={notifications.unread ? `${notifications.label}, unread` : notifications.label}
                {...stylex.props(s.focus, s.meBell, rail && s.meBellRail)}
              >
                <HugeiconsIcon icon={Notification03Icon} size={16} strokeWidth={1.6} aria-hidden />
                {notifications.unread ? <span aria-hidden {...stylex.props(s.badgeDot, bellHot && s.badgeDotHot)} /> : null}
              </button>
            </>
          ) : null}
        </div>
      </div>
    </aside>
  )
}

const HALF = "#F6F6F7" // white mixed 50% into the tile fill, the bell and card hover

const s = stylex.create({
  side: {
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
    gap: 14,
    width: 228,
    maxWidth: "100%",
    height: "100%",
    minHeight: 560,
    paddingBlock: 14,
    paddingInline: 10,
    backgroundColor: "#F5F5F6",
    color: "#2A3342",
    fontFamily: "inherit",
    fontSize: 14,
    lineHeight: 1.45,
    transitionProperty: "width",
    transitionDuration: "220ms",
    transitionTimingFunction: "cubic-bezier(.2,.7,.2,1)",
  },
  sideRail: { width: 60, paddingInline: 8 },
  head: { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 14, minHeight: 32 },
  headRail: { flexDirection: "column", justifyContent: "center", gap: 10 },
  brand: { display: "flex", flexShrink: 1, alignItems: "center", minWidth: 0, minHeight: 32, paddingInline: 4 },
  brandRail: { paddingInline: 0, minHeight: 0, justifyContent: "center" },
  brandName: { fontSize: 15, fontWeight: 600, letterSpacing: "-0.01em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" },
  logo: { display: "block", width: 28, height: 28, borderRadius: 7, flexShrink: 0 },
  focus: {
    margin: 0,
    font: "inherit",
    textAlign: "start",
    cursor: "pointer",
    outlineColor: "#5E88A8",
    outlineOffset: 2,
    outlineWidth: 2,
    outlineStyle: { default: "none", ":focus-visible": "solid" },
  },
  // A bare icon, like the rest of the sidebar: no outline or fill until hovered.
  collapseBtn: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    width: 30,
    height: 30,
    padding: 0,
    borderWidth: 0,
    borderRadius: 8,
    backgroundColor: { default: "transparent", ":hover": "#ECECEE" },
    color: { default: "#5E6673", ":hover": "#2A3342" },
  },
  // Sits 2px from the fold toggle, so the two read as one pair of controls.
  find: { marginInlineStart: "auto", marginInlineEnd: -6 },
  findRail: { marginInlineStart: 0, marginInlineEnd: 0 },
  scroll: { display: "grid", gridTemplateColumns: "minmax(0, 1fr)", alignContent: "start", gap: 8, flexGrow: 1, minHeight: 0, overflowY: "auto", scrollbarWidth: "none" },
  nav: { display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 1 },
  item: {
    position: "relative",
    boxSizing: "border-box",
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 10,
    width: "100%",
    height: { default: 32, [COARSE]: 42 },
    paddingBlock: 0,
    paddingInline: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
    color: { default: "#5E6673", ":hover": "#2A3342" },
    backgroundColor: { default: "transparent", ":hover": "#ECECEE" },
    fontSize: 13.5,
    fontWeight: 500,
    transitionProperty: "background-color, color",
    transitionDuration: "140ms",
  },
  itemRail: { justifyContent: "center", paddingInline: 0 },
  // The current page sits on white with the cards' own hairline.
  itemOn: {
    backgroundColor: { default: "#FFFFFF", ":hover": "#FFFFFF" },
    borderColor: "rgba(42, 51, 66, 0.075)",
    color: { default: "#2A3342", ":hover": "#2A3342" },
  },
  navIcon: { display: "flex", color: "inherit", flexShrink: 0 },
  navSpace: { display: "flex", flexDirection: "column", gap: 2 },
  // The open workspace reads as a heading over its pages, not as a selected item.
  spaceOpen: { color: { default: "#2A3342", ":hover": "#2A3342" } },
  spaceRow: { position: "relative", display: "flex" },
  spaceLink: { flexGrow: 1, paddingInlineEnd: 32 },
  spaceLinkRail: { flexGrow: 1 },
  // A small square button at the row's end; invisible until the row is hovered or the button is focused.
  spaceToggle: {
    position: "absolute",
    insetInlineEnd: 4,
    top: "50%",
    transform: "translateY(-50%)",
    width: 24,
    height: 24,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
    borderRadius: 7,
    padding: 0,
    color: { default: "#6E7480", ":hover": "#2A3342" },
    backgroundColor: { default: "transparent", ":hover": "#FFFFFF" },
    opacity: { default: 0, ":focus-visible": 1, [stylex.when.ancestor(":hover")]: 1 },
    transitionProperty: "opacity, background-color, color",
    transitionDuration: "120ms",
  },
  spaceChevron: { display: "inline-flex", transitionProperty: "transform", transitionDuration: "160ms" },
  spaceChevronOpen: { transform: "rotate(90deg)" },
  // Its pages hang under it on a faint guide line.
  spacePages: {
    display: "flex",
    flexDirection: "column",
    gap: 2,
    marginInlineStart: 16,
    paddingInlineStart: 8,
    borderInlineStartWidth: 1,
    borderInlineStartStyle: "solid",
    borderInlineStartColor: "rgba(42, 51, 66, 0.075)",
    marginBottom: 6,
  },
  // In the icon rail the open workspace's pages sit together in a soft tray.
  spacePagesRail: {
    marginInlineStart: 0,
    paddingInlineStart: 3,
    paddingInlineEnd: 3,
    paddingBlock: 3,
    borderInlineStartWidth: 0,
    borderRadius: 12,
    backgroundColor: "rgba(29, 81, 141, 0.05)",
  },
  itemText: { flexGrow: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  count: { flexShrink: 0, marginInlineStart: 6, fontSize: 11.5, fontWeight: 500, color: "#6E7480", fontVariantNumeric: "tabular-nums" },
  foot: { marginTop: "auto", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 6 },
  me: {
    position: "relative",
    display: "flex",
    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "flex-start",
    padding: 3,
    marginTop: 4,
    borderRadius: 12,
    backgroundColor: "#ECECEE",
    minWidth: 0,
  },
  meRail: { flexDirection: "column-reverse", justifyContent: "center" },
  meBtn: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    flexGrow: 1,
    minWidth: 0,
    minHeight: 42,
    paddingInline: 5,
    borderRadius: 9,
    color: "#2A3342",
  },
  meBtnRail: { justifyContent: "center", paddingInline: 0 },
  avatar: { display: "block", width: 30, height: 30, flexShrink: 0, borderRadius: 999, objectFit: "cover", backgroundColor: "#F4F4F5" },
  meText: { display: "grid", minWidth: 0, lineHeight: 1.3 },
  meName: { fontSize: 13, fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  meRole: { fontSize: 11.5, lineHeight: 1.3, color: "#6E7480", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  meRule: { flexShrink: 0, alignSelf: "stretch", width: 1, marginBlock: 8, marginInline: 1, backgroundColor: "rgba(42, 51, 66, 0.11)" },
  meRuleRail: { width: "auto", height: 1, marginBlock: 0, marginInline: 6 },
  meRuleOff: { opacity: 0 },
  meBell: {
    position: "relative",
    display: "grid",
    placeItems: "center",
    flexShrink: 0,
    width: 32,
    minHeight: 42,
    padding: 0,
    borderWidth: 0,
    borderRadius: 9,
    backgroundColor: { default: "transparent", ":hover": HALF },
    color: { default: "#5E6673", ":hover": "#2A3342" },
  },
  meBellRail: { width: "100%", minHeight: 36 },
  // The ring takes the tile's own fill, so the dot reads as cut out of it.
  badgeDot: {
    position: "absolute",
    top: "calc(50% - 10px)",
    insetInlineEnd: "calc(50% - 10px)",
    boxSizing: "border-box",
    width: 7,
    height: 7,
    borderRadius: 999,
    backgroundColor: "#3284F6",
    borderWidth: 1.5,
    borderStyle: "solid",
    borderColor: "#ECECEE",
  },
  badgeDotHot: { borderColor: HALF },
})
