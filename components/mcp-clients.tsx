"use client"

import { useEffect, useState } from "react"
import * as stylex from "@stylexjs/stylex"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowDown01Icon, LinkSquare02Icon } from "@hugeicons/core-free-icons"

import { CopyButton } from "@/components/copy-button"
import { CLIENT_GROUPS, type McpClient, type McpSetup } from "@/lib/mcp-clients"

const PHONE = "@media (max-width: 639px)"
const NARROW = "@media (max-width: 959px)"

/**
 * One tool at a time: pick it on the left (a native select on narrow screens), then copy its
 * remote or local setup. The pick is kept in the URL hash so a link can open on, say, #cursor.
 */
export function McpClients({ clients }: { clients: McpClient[] }) {
  const [id, setId] = useState(clients[0].id)
  const client = clients.find((c) => c.id === id) ?? clients[0]

  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash.slice(1)
      if (clients.some((c) => c.id === h)) setId(h)
    }
    fromHash()
    window.addEventListener("hashchange", fromHash)
    return () => window.removeEventListener("hashchange", fromHash)
  }, [clients])

  const pick = (next: string) => {
    setId(next)
    window.history.replaceState(null, "", `#${next}`)
  }

  return (
    <div {...stylex.props(styles.wrap)}>
      <nav aria-label="AI tools" {...stylex.props(styles.list)}>
        {CLIENT_GROUPS.map((group) => (
          <div key={group} {...stylex.props(styles.group)}>
            <p {...stylex.props(styles.groupLabel)}>{group}</p>
            {clients
              .filter((c) => c.group === group)
              .map((c) => (
                <button
                  key={c.id}
                  type="button"
                  aria-current={c.id === client.id ? "true" : undefined}
                  onClick={() => pick(c.id)}
                  {...stylex.props(styles.item, c.id === client.id && styles.itemOn)}
                >
                  {c.name}
                  {!c.remote && <span {...stylex.props(styles.itemNote)}>local</span>}
                </button>
              ))}
          </div>
        ))}
      </nav>

      <label {...stylex.props(styles.selectPill)}>
        <span {...stylex.props(styles.selectLabel)}>Tool</span>
        <select value={client.id} onChange={(e) => pick(e.target.value)} {...stylex.props(styles.select)}>
          {CLIENT_GROUPS.map((group) => (
            <optgroup key={group} label={group}>
              {clients
                .filter((c) => c.group === group)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <HugeiconsIcon icon={ArrowDown01Icon} size={16} strokeWidth={1.6} {...stylex.props(styles.chevron)} />
      </label>

      <div {...stylex.props(styles.panel)}>
        <div {...stylex.props(styles.panelHead)}>
          <h3 {...stylex.props(styles.h2)}>{client.name}</h3>
          <p {...stylex.props(styles.sub)}>{client.summary}</p>
        </div>
        <div {...stylex.props(styles.ways)}>
          {client.remote && <Way title="Remote" sub="Nothing to install. Reads Kaaru over HTTP; your agent writes the files." setup={client.remote} />}
          {client.local && <Way title="Local" sub="Runs npx in your project, so it can also add components for you." setup={client.local} />}
        </div>
        {client.docs && (
          <a href={client.docs} target="_blank" rel="noreferrer" {...stylex.props(styles.docs)}>
            {client.name} MCP docs
            <HugeiconsIcon icon={LinkSquare02Icon} size={14} strokeWidth={1.6} />
          </a>
        )}
      </div>
    </div>
  )
}

function Way({ title, sub, setup }: { title: string; sub: string; setup: McpSetup }) {
  return (
    <section aria-label={title} {...stylex.props(styles.card)}>
      <div>
        <h4 {...stylex.props(styles.h3)}>{title}</h4>
        <p {...stylex.props(styles.sub)}>{sub}</p>
      </div>
      {setup.install && (
        <a href={setup.install.href} {...stylex.props(styles.install)}>
          {setup.install.label}
        </a>
      )}
      {setup.command && <Snippet label={setup.commandLabel ?? "Run in a terminal"} text={setup.command} />}
      {setup.code && <Snippet label={setup.where ?? "Config"} text={setup.code} block />}
      {!setup.code && setup.where && <p {...stylex.props(styles.where)}>{setup.where}</p>}
      {setup.steps && (
        <ol {...stylex.props(styles.steps)}>
          {setup.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      )}
      {setup.note && <p {...stylex.props(styles.note)}>{setup.note}</p>}
    </section>
  )
}

function Snippet({ label, text, block = false }: { label: string; text: string; block?: boolean }) {
  return (
    <div {...stylex.props(styles.snippet)}>
      <p {...stylex.props(styles.snippetLabel)}>{label}</p>
      <div {...stylex.props(styles.row, block && styles.rowBlock)}>
        {block ? (
          <pre tabIndex={0} aria-label={label} {...stylex.props(styles.pre)}>
            <code>{text}</code>
          </pre>
        ) : (
          <code {...stylex.props(styles.code)}>{text}</code>
        )}
        <CopyButton text={text} label="Copy" />
      </div>
    </div>
  )
}

const mono = "var(--font-mono), ui-monospace, monospace"

const styles = stylex.create({
  wrap: {
    display: "grid",
    gridTemplateColumns: { default: "208px minmax(0, 1fr)", [NARROW]: "minmax(0, 1fr)" },
    columnGap: 48,
    rowGap: 20,
    alignItems: "start",
  },
  list: {
    display: { default: "flex", [NARROW]: "none" },
    flexDirection: "column",
    gap: 20,
    position: "sticky",
    top: 92,
  },
  group: { display: "flex", flexDirection: "column", gap: 2 },
  groupLabel: {
    margin: 0,
    marginBottom: 6,
    paddingInline: 12,
    fontSize: 12,
    lineHeight: "16px",
    letterSpacing: "0.025em",
    textTransform: "uppercase",
    color: "var(--k-faint)",
  },
  item: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    height: 32,
    paddingInline: 12,
    borderWidth: 0,
    borderRadius: 14,
    backgroundColor: { default: "transparent", ":hover": "var(--k-fill)" },
    color: { default: "var(--k-muted)", ":hover": "var(--k-text)" },
    font: "inherit",
    fontSize: 14,
    textAlign: "left",
    cursor: "pointer",
  },
  itemOn: {
    backgroundColor: { default: "var(--k-tint)", ":hover": "var(--k-tint)" },
    color: { default: "var(--k-text)", ":hover": "var(--k-text)" },
  },
  itemNote: { fontSize: 12, color: "var(--k-faint)" },
  selectPill: {
    display: { default: "none", [NARROW]: "inline-flex" },
    alignItems: "center",
    gap: 6,
    position: "relative",
    justifySelf: "start",
    maxWidth: "100%",
    height: 36,
    paddingLeft: 14,
    borderRadius: 999,
    backgroundColor: "var(--k-tint)",
    fontSize: 14,
    ":focus-within": { outline: "2px solid var(--k-focus)", outlineOffset: 2 },
  },
  selectLabel: { color: "var(--k-muted)", flexShrink: 0 },
  select: {
    appearance: "none",
    minWidth: 0,
    height: "100%",
    paddingRight: 36,
    borderWidth: 0,
    backgroundColor: "transparent",
    color: "var(--k-text)",
    font: "inherit",
    fontWeight: 500,
    cursor: "pointer",
    outline: "none",
  },
  chevron: { position: "absolute", right: 12, pointerEvents: "none", color: "var(--k-muted)" },
  panel: { display: "flex", flexDirection: "column", gap: 20, minWidth: 0 },
  panelHead: { display: "flex", flexDirection: "column" },
  h2: { margin: 0, fontSize: 24, lineHeight: "32px", fontWeight: 500, letterSpacing: "-0.02em" },
  h3: { margin: 0, fontSize: 18, lineHeight: "24px", fontWeight: 500, letterSpacing: "-0.01em" },
  sub: { margin: 0, marginTop: 4, fontSize: 14, lineHeight: "20px", color: "var(--k-muted)", textWrap: "pretty" },
  ways: {
    display: "grid",
    gridTemplateColumns: { default: "repeat(auto-fit, minmax(min(100%, 340px), 1fr))" },
    gap: 20,
    alignItems: "start",
  },
  card: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
    minWidth: 0,
    padding: { default: 24, [PHONE]: 16 },
    borderRadius: 20,
    backgroundColor: "var(--k-fill)",
  },
  install: {
    display: "inline-flex",
    alignItems: "center",
    alignSelf: "flex-start",
    height: 36,
    paddingInline: 16,
    borderRadius: 999,
    backgroundColor: "var(--k-text)",
    color: "var(--k-canvas)",
    fontSize: 13,
    fontWeight: 500,
    textDecoration: "none",
    whiteSpace: "nowrap",
  },
  snippet: { display: "flex", flexDirection: "column", gap: 8, minWidth: 0 },
  snippetLabel: {
    margin: 0,
    fontSize: 12,
    lineHeight: "16px",
    color: "var(--k-faint)",
    overflowWrap: "anywhere",
    fontFamily: mono,
  },
  row: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    minWidth: 0,
    padding: 4,
    paddingLeft: 16,
    borderRadius: { default: 999, [PHONE]: 16 },
    backgroundColor: "var(--k-canvas)",
  },
  rowBlock: { alignItems: "flex-start", borderRadius: 16 },
  code: {
    minWidth: 0,
    fontFamily: mono,
    fontSize: 12.5,
    lineHeight: 1.6,
    overflowX: { default: "auto", [PHONE]: "visible" },
    whiteSpace: { default: "nowrap", [PHONE]: "normal" },
    overflowWrap: "anywhere",
    scrollbarWidth: "none",
  },
  pre: {
    margin: 0,
    minWidth: 0,
    paddingBlock: 10,
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    fontFamily: mono,
    fontSize: 12.5,
    lineHeight: 1.6,
  },
  where: { margin: 0, fontSize: 14, lineHeight: "20px" },
  steps: {
    margin: 0,
    paddingLeft: 20,
    display: "flex",
    flexDirection: "column",
    gap: 6,
    fontSize: 14,
    lineHeight: "20px",
    color: "var(--k-muted)",
  },
  note: { margin: 0, fontSize: 13, lineHeight: "18px", color: "var(--k-faint)", textWrap: "pretty" },
  docs: {
    display: "inline-flex",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    fontSize: 13,
    color: { default: "var(--k-muted)", ":hover": "var(--k-text)" },
    textDecoration: "underline",
    textUnderlineOffset: 3,
    textDecorationColor: "var(--k-line-strong)",
  },
})
