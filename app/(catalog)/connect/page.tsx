import type { Metadata } from "next"
import * as stylex from "@stylexjs/stylex"

import { CopyButton } from "@/components/copy-button"
import { McpClients } from "@/components/mcp-clients"
import { PageHead } from "@/components/page-head"
import { MCP_URL } from "@/lib/catalog"
import { GENERIC, MCP_CLIENTS } from "@/lib/mcp-clients"

export const metadata: Metadata = {
  title: "MCP",
  description: "Connect an agent to Kaaru over MCP, remotely over HTTP or locally with npx, and let it find, read and add components.",
}

const PHONE = "@media (max-width: 639px)"
const NARROW = "@media (max-width: 959px)"

const LOCAL = "npx -y kaaru mcp"

const TOOLS: { name: string; does: string; where: "Remote and local" | "Local only" }[] = [
  { name: "list_categories", does: "Every category, its group and how many looks it comes in.", where: "Remote and local" },
  { name: "list_looks", does: "Every look family with its count, theme and the parts it covers.", where: "Remote and local" },
  { name: "search_components", does: "Finds components by part, look, theme, density, typeface or use.", where: "Remote and local" },
  { name: "get_component", does: "One component's description, tags, when to use it, props and add command.", where: "Remote and local" },
  { name: "get_component_code", does: "The component's source and its category's props, ready to write into a project.", where: "Remote and local" },
  { name: "add_components", does: "Copies one or more components into components/kaaru in the current project.", where: "Local only" },
]

function Command({ label, text, block = false }: { label: string; text: string; block?: boolean }) {
  return (
    <div {...stylex.props(styles.commandWrap)}>
      <p {...stylex.props(styles.commandLabel)}>{label}</p>
      <div data-scroll-row="" {...stylex.props(block ? styles.blockRow : styles.commandRow)}>
        {block ? (
          <pre {...stylex.props(styles.pre)}>
            <code>{text}</code>
          </pre>
        ) : (
          <code data-no-scrollbar="" {...stylex.props(styles.code)}>
            {text}
          </code>
        )}
        <CopyButton text={text} label="Copy" />
      </div>
    </div>
  )
}

export default function McpPage() {
  return (
    <>
      <PageHead
        title="Connect an agent"
        subtitle="Kaaru runs as an MCP server. An agent can list the looks and parts, search them, read a component's code and, on your own machine, add it to the project."
      />

      <div {...stylex.props(styles.ways)}>
        <section aria-labelledby="remote" {...stylex.props(styles.card)}>
          <div>
            <h2 id="remote" {...stylex.props(styles.h2)}>
              Remote
            </h2>
            <p {...stylex.props(styles.sub)}>Nothing to install. Your agent reads from Kaaru over HTTP and writes the files itself.</p>
          </div>
          <Command label="Server URL" text={MCP_URL} />
        </section>
        <section aria-labelledby="local" {...stylex.props(styles.card)}>
          <div>
            <h2 id="local" {...stylex.props(styles.h2)}>
              Local
            </h2>
            <p {...stylex.props(styles.sub)}>Runs in your project over stdio, so it can also add components for you.</p>
          </div>
          <Command label="Command" text={LOCAL} />
        </section>
      </div>

      <section aria-labelledby="setup" {...stylex.props(styles.setup)}>
        <div>
          <h2 id="setup" {...stylex.props(styles.h2)}>
            Set it up in your tool
          </h2>
          <p {...stylex.props(styles.sub)}>
            {MCP_CLIENTS.length} agents, editors and apps. Each one names its keys a little differently, so copy the version for yours.
          </p>
        </div>
        <McpClients clients={MCP_CLIENTS} />
      </section>

      <section aria-labelledby="other" {...stylex.props(styles.setup)}>
        <div>
          <h2 id="other" {...stylex.props(styles.h2)}>
            Any other tool
          </h2>
          <p {...stylex.props(styles.sub)}>Most MCP clients read this shape. If yours wants a transport for the URL, choose Streamable HTTP.</p>
        </div>
        <div {...stylex.props(styles.ways)}>
          <div {...stylex.props(styles.card)}>
            <Command label="Remote" text={GENERIC.remote} block />
          </div>
          <div {...stylex.props(styles.card)}>
            <Command label="Local" text={GENERIC.local} block />
          </div>
        </div>
      </section>

      <section aria-labelledby="tools" {...stylex.props(styles.tools)}>
        <div>
          <h2 id="tools" {...stylex.props(styles.h2)}>
            Tools
          </h2>
          <p {...stylex.props(styles.sub)}>What the agent can call. Adding files needs the local server.</p>
        </div>
        <ul {...stylex.props(styles.toolList)}>
          {TOOLS.map((t) => (
            <li key={t.name} {...stylex.props(styles.tool)}>
              <code {...stylex.props(styles.toolName)}>{t.name}</code>
              <span {...stylex.props(styles.toolDoes)}>{t.does}</span>
              <span {...stylex.props(styles.toolWhere, t.where === "Local only" && styles.toolLocal)}>{t.where}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

const styles = stylex.create({
  ways: {
    display: "grid",
    gridTemplateColumns: { default: "repeat(2, minmax(0, 1fr))", [NARROW]: "minmax(0, 1fr)" },
    gap: 20,
    alignItems: "start",
  },
  card: {
    display: "flex",
    flexDirection: "column",
    gap: 20,
    minWidth: 0,
    padding: { default: 24, [PHONE]: 16 },
    borderRadius: 20,
    backgroundColor: "var(--k-fill)",
  },
  h2: { margin: 0, fontSize: 24, lineHeight: "32px", fontWeight: 500, letterSpacing: "-0.02em" },
  sub: { margin: 0, marginTop: 4, fontSize: 14, lineHeight: "20px", color: "var(--k-muted)", textWrap: "pretty" },
  commandWrap: { display: "flex", flexDirection: "column", gap: 8, minWidth: 0 },
  commandLabel: { margin: 0, fontSize: 12, lineHeight: "16px", letterSpacing: "0.025em", textTransform: "uppercase", color: "var(--k-faint)" },
  commandRow: {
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
  blockRow: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
    minWidth: 0,
    padding: 4,
    paddingLeft: 16,
    borderRadius: 16,
    backgroundColor: "var(--k-canvas)",
  },
  code: {
    minWidth: 0,
    fontFamily: "var(--font-mono), ui-monospace, monospace",
    fontSize: 12.5,
    lineHeight: 1.6,
    // Phones wrap long commands instead of hiding their ends; the copy button takes the whole line.
    overflowX: { default: "auto", [PHONE]: "visible" },
    whiteSpace: { default: "nowrap", [PHONE]: "normal" },
    overflowWrap: "anywhere",
    scrollbarWidth: "none",
    overscrollBehaviorX: "contain",
  },
  pre: {
    margin: 0,
    minWidth: 0,
    paddingBlock: 10,
    whiteSpace: "pre-wrap",
    overflowWrap: "anywhere",
    fontFamily: "var(--font-mono), ui-monospace, monospace",
    fontSize: 12.5,
    lineHeight: 1.6,
  },
  setup: { display: "flex", flexDirection: "column", gap: 24, marginTop: 72 },
  tools: { display: "flex", flexDirection: "column", gap: 16, marginTop: 72, maxWidth: 1080 },
  toolList: { listStyle: "none", margin: 0, padding: 0 },
  tool: {
    display: "grid",
    gridTemplateColumns: { default: "220px minmax(0, 1fr) 140px", [PHONE]: "minmax(0, 1fr) auto" },
    gridTemplateAreas: { default: '"name does where"', [PHONE]: '"name where" "does does"' },
    alignItems: "baseline",
    columnGap: 24,
    rowGap: 4,
    paddingBlock: 14,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: "var(--k-line)",
  },
  toolName: { gridArea: "name", fontFamily: "var(--font-mono), ui-monospace, monospace", fontSize: 13, overflowWrap: "anywhere" },
  toolDoes: { gridArea: "does", fontSize: 14, lineHeight: "20px", color: "var(--k-muted)" },
  toolWhere: { gridArea: "where", justifySelf: "end", fontSize: 12, color: "var(--k-faint)", whiteSpace: "nowrap" },
  toolLocal: { color: "var(--k-text)" },
})
