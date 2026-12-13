// How to add Kaaru's MCP server in each AI tool. Checked against each tool's docs on 2026-12-13;
// key names differ between tools (url / httpUrl / uri / serverUrl, mcpServers / servers /
// context_servers / mcp.servers), so each snippet is written out in full rather than generated.
import { MCP_URL } from "@/lib/catalog"

export type McpSetup = {
  /** File path(s) the snippet goes in, or where in the app to paste it. */
  where?: string
  code?: string
  command?: string
  commandLabel?: string
  install?: { href: string; label: string }
  steps?: string[]
  note?: string
}

export type McpClient = {
  id: string
  name: string
  group: (typeof CLIENT_GROUPS)[number]
  summary: string
  docs?: string
  remote?: McpSetup
  local?: McpSetup
}

export const CLIENT_GROUPS = ["Agent CLIs", "Editors", "Editor extensions", "Apps"] as const

const LOCAL_CMD = "npx -y kaaru mcp"
const ARGS = ["-y", "kaaru", "mcp"]
const j = (o: unknown) => JSON.stringify(o, null, 2)
const b64 = (o: unknown) => btoa(JSON.stringify(o))

const REMOTE_INNER = { url: MCP_URL }
const LOCAL_INNER = { command: "npx", args: ARGS }
const COMMON_REMOTE = j({ mcpServers: { kaaru: REMOTE_INNER } })
const COMMON_LOCAL = j({ mcpServers: { kaaru: LOCAL_INNER } })

export const MCP_CLIENTS: McpClient[] = [
  // Agent CLIs
  {
    id: "claude-code",
    name: "Claude Code",
    group: "Agent CLIs",
    summary: "One command. Add --scope user to use it in every project, or --scope project to share it through .mcp.json.",
    docs: "https://code.claude.com/docs/en/mcp",
    remote: {
      command: `claude mcp add --transport http kaaru ${MCP_URL}`,
      where: ".mcp.json (or ~/.claude.json)",
      code: j({ mcpServers: { kaaru: { type: "http", url: MCP_URL } } }),
    },
    local: {
      command: `claude mcp add --transport stdio kaaru -- ${LOCAL_CMD}`,
      where: ".mcp.json (or ~/.claude.json)",
      code: j({ mcpServers: { kaaru: { type: "stdio", command: "npx", args: ARGS } } }),
    },
  },
  {
    id: "codex",
    name: "Codex CLI",
    group: "Agent CLIs",
    summary: "OpenAI's coding agent. Settings live in TOML, not JSON.",
    docs: "https://learn.chatgpt.com/docs/extend/mcp?surface=cli",
    remote: {
      command: `codex mcp add kaaru --url ${MCP_URL}`,
      where: "~/.codex/config.toml",
      code: `[mcp_servers.kaaru]\nurl = "${MCP_URL}"`,
    },
    local: {
      command: `codex mcp add kaaru -- ${LOCAL_CMD}`,
      where: "~/.codex/config.toml",
      code: `[mcp_servers.kaaru]\ncommand = "npx"\nargs = ["-y", "kaaru", "mcp"]`,
    },
  },
  {
    id: "gemini-cli",
    name: "Gemini CLI",
    group: "Agent CLIs",
    summary: "Use httpUrl for Kaaru: in Gemini CLI, url means the older SSE transport.",
    docs: "https://geminicli.com/docs/tools/mcp-server/",
    remote: {
      command: `gemini mcp add --transport http -s user kaaru ${MCP_URL}`,
      where: "~/.gemini/settings.json (or .gemini/settings.json)",
      code: j({ mcpServers: { kaaru: { httpUrl: MCP_URL } } }),
    },
    local: {
      where: "~/.gemini/settings.json (or .gemini/settings.json)",
      code: COMMON_LOCAL,
      note: "Edit the file rather than using gemini mcp add, which can read -y as its own flag.",
    },
  },
  {
    id: "copilot-cli",
    name: "GitHub Copilot CLI",
    group: "Agent CLIs",
    summary: "Reads ~/.copilot/mcp-config.json, or .mcp.json in the project, which wins.",
    docs: "https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers",
    remote: {
      command: `copilot mcp add --transport http kaaru ${MCP_URL}`,
      where: "~/.copilot/mcp-config.json",
      code: j({ mcpServers: { kaaru: { type: "http", url: MCP_URL, tools: ["*"] } } }),
    },
    local: {
      command: `copilot mcp add kaaru -- ${LOCAL_CMD}`,
      where: "~/.copilot/mcp-config.json",
      code: j({ mcpServers: { kaaru: { type: "local", command: "npx", args: ARGS, tools: ["*"] } } }),
    },
  },
  {
    id: "opencode",
    name: "opencode",
    group: "Agent CLIs",
    summary: "Servers go under mcp.servers, and a local command is one array.",
    docs: "https://opencode.ai/docs/mcp-servers/",
    remote: {
      command: `opencode mcp add kaaru --url ${MCP_URL} --global`,
      where: "~/.config/opencode/opencode.json (or opencode.json)",
      code: j({ $schema: "https://opencode.ai/config.json", mcp: { servers: { kaaru: { type: "remote", url: MCP_URL } } } }),
    },
    local: {
      command: `opencode mcp add kaaru -- ${LOCAL_CMD}`,
      where: "~/.config/opencode/opencode.json (or opencode.json)",
      code: j({ $schema: "https://opencode.ai/config.json", mcp: { servers: { kaaru: { type: "local", command: ["npx", ...ARGS] } } } }),
    },
  },
  {
    id: "amp",
    name: "Amp",
    group: "Agent CLIs",
    summary: "Workspace servers in .amp/settings.json need approving once with amp mcp approve kaaru.",
    docs: "https://ampcode.com/docs/customize/mcp",
    remote: {
      command: `amp mcp add kaaru ${MCP_URL}`,
      where: "~/.config/amp/settings.json",
      code: j({ "amp.mcpServers": { kaaru: REMOTE_INNER } }),
    },
    local: {
      command: `amp mcp add kaaru -- ${LOCAL_CMD}`,
      where: "~/.config/amp/settings.json",
      code: j({ "amp.mcpServers": { kaaru: LOCAL_INNER } }),
    },
  },
  {
    id: "goose",
    name: "Goose",
    group: "Agent CLIs",
    summary: "Goose calls servers extensions. Its keys are uri and cmd.",
    docs: "https://goose-docs.ai/docs/getting-started/using-extensions",
    remote: {
      install: {
        href: `goose://extension?url=${encodeURIComponent(MCP_URL)}&type=streamable_http&id=kaaru&name=kaaru&description=${encodeURIComponent("Kaaru components")}`,
        label: "Add to Goose",
      },
      where: "~/.config/goose/config.yaml",
      code: `extensions:\n  kaaru:\n    name: kaaru\n    type: streamable_http\n    uri: ${MCP_URL}\n    enabled: true\n    timeout: 300`,
    },
    local: {
      command: "goose configure",
      commandLabel: "Or run, then choose Add Extension",
      where: "~/.config/goose/config.yaml",
      code: `extensions:\n  kaaru:\n    name: kaaru\n    type: stdio\n    cmd: npx\n    args: ["-y", "kaaru", "mcp"]\n    enabled: true\n    timeout: 300`,
    },
  },
  {
    id: "warp",
    name: "Warp",
    group: "Agent CLIs",
    summary: "Settings › Agents › MCP servers › Add, then paste. Warp also picks up a project's .mcp.json.",
    docs: "https://docs.warp.dev/agent-platform/capabilities/mcp",
    remote: { where: "Settings › Agents › MCP servers › Add (or ~/.warp/.mcp.json)", code: COMMON_REMOTE },
    local: { where: "Settings › Agents › MCP servers › Add (or ~/.warp/.mcp.json)", code: COMMON_LOCAL },
  },

  // Editors
  {
    id: "cursor",
    name: "Grok Build (Cursor)",
    group: "Editors",
    summary: "Cursor is now Grok Build. The button installs Kaaru in one click; the files are unchanged.",
    docs: "https://docs.grok.com/build/agents-window/mcp",
    remote: {
      install: { href: `cursor://anysphere.cursor-deeplink/mcp/install?name=kaaru&config=${b64(REMOTE_INNER)}`, label: "Add to Grok Build" },
      where: "~/.cursor/mcp.json (or .cursor/mcp.json)",
      code: COMMON_REMOTE,
    },
    local: {
      install: { href: `cursor://anysphere.cursor-deeplink/mcp/install?name=kaaru&config=${b64(LOCAL_INNER)}`, label: "Add to Grok Build" },
      where: "~/.cursor/mcp.json (or .cursor/mcp.json)",
      code: COMMON_LOCAL,
    },
  },
  {
    id: "vscode",
    name: "VS Code",
    group: "Editors",
    summary: "For GitHub Copilot's agent. Older setups use .vscode/mcp.json with a top-level \"servers\" key instead.",
    docs: "https://code.visualstudio.com/docs/agents/reference/mcp-configuration",
    remote: {
      install: {
        href: `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: "kaaru", type: "http", url: MCP_URL }))}`,
        label: "Add to VS Code",
      },
      command: `code --add-mcp '${JSON.stringify({ name: "kaaru", type: "http", url: MCP_URL })}'`,
      commandLabel: "Or run",
      where: ".mcp.json (or ~/.copilot/mcp-config.json)",
      code: j({ mcpServers: { kaaru: { type: "http", url: MCP_URL } } }),
    },
    local: {
      install: {
        href: `vscode:mcp/install?${encodeURIComponent(JSON.stringify({ name: "kaaru", type: "stdio", command: "npx", args: ARGS }))}`,
        label: "Add to VS Code",
      },
      command: `code --add-mcp '${JSON.stringify({ name: "kaaru", type: "stdio", command: "npx", args: ARGS })}'`,
      commandLabel: "Or run",
      where: ".mcp.json (or ~/.copilot/mcp-config.json)",
      code: j({ mcpServers: { kaaru: { type: "stdio", command: "npx", args: ARGS } } }),
    },
  },
  {
    id: "windsurf",
    name: "Devin Desktop (Windsurf)",
    group: "Editors",
    summary: "Windsurf is now Devin Desktop. Older Windsurf builds read ~/.codeium/windsurf/mcp_config.json with serverUrl.",
    docs: "https://docs.devin.ai/desktop/cascade/mcp",
    remote: {
      where: "~/.config/devin/mcp_config.json (or .devin/mcp_config.json)",
      code: j({ mcpServers: { kaaru: { url: MCP_URL, transport: "http" } } }),
    },
    local: { where: "~/.config/devin/mcp_config.json (or .devin/mcp_config.json)", code: COMMON_LOCAL },
  },
  {
    id: "zed",
    name: "Zed",
    group: "Editors",
    summary: "Zed calls them context servers. Add the block to settings, or use Settings › AI › MCP Servers.",
    docs: "https://zed.dev/docs/ai/mcp",
    remote: { where: "~/.config/zed/settings.json (or .zed/settings.json)", code: j({ context_servers: { kaaru: REMOTE_INNER } }) },
    local: {
      where: "~/.config/zed/settings.json (or .zed/settings.json)",
      code: j({ context_servers: { kaaru: { command: "npx", args: ARGS, env: {} } } }),
    },
  },
  {
    id: "jetbrains",
    name: "JetBrains",
    group: "Editors",
    summary: "AI Assistant: Settings › Tools › AI Assistant › Model Context Protocol (MCP) › Add, then paste. Junie reads the file below.",
    docs: "https://www.jetbrains.com/help/ai-assistant/mcp.html",
    remote: { where: "AI Assistant settings, or ~/.junie/mcp/mcp.json for Junie", code: COMMON_REMOTE, note: "Pick HTTP as the transport in AI Assistant's dialog." },
    local: { where: "AI Assistant settings, or ~/.junie/mcp/mcp.json for Junie", code: COMMON_LOCAL },
  },
  {
    id: "kiro",
    name: "Kiro",
    group: "Editors",
    summary: "One-click install, or the workspace file .kiro/settings/mcp.json.",
    docs: "https://kiro.dev/docs/mcp/configuration/",
    remote: {
      install: { href: `https://kiro.dev/launch/mcp/add?name=kaaru&config=${encodeURIComponent(JSON.stringify(REMOTE_INNER))}`, label: "Add to Kiro" },
      command: `kiro-cli mcp add --name kaaru --url ${MCP_URL} --scope global`,
      commandLabel: "Or run",
      where: "~/.kiro/settings/mcp.json",
      code: COMMON_REMOTE,
    },
    local: {
      install: { href: `https://kiro.dev/launch/mcp/add?name=kaaru&config=${encodeURIComponent(JSON.stringify(LOCAL_INNER))}`, label: "Add to Kiro" },
      where: "~/.kiro/settings/mcp.json",
      code: COMMON_LOCAL,
    },
  },
  {
    id: "trae",
    name: "Trae",
    group: "Editors",
    summary: "One-click install, or Settings › MCP › Add › Raw Config (JSON).",
    docs: "https://docs.trae.ai/ide/add-mcp-servers",
    remote: {
      install: { href: `trae://trae.ai-ide/mcp-import?type=http&name=kaaru&config=${encodeURIComponent(b64(REMOTE_INNER))}`, label: "Add to Trae" },
      where: "Settings › MCP › Add › Raw Config (JSON)",
      code: COMMON_REMOTE,
    },
    local: {
      install: { href: `trae://trae.ai-ide/mcp-import?type=stdio&name=kaaru&config=${encodeURIComponent(b64(LOCAL_INNER))}`, label: "Add to Trae" },
      where: "Settings › MCP › Add › Raw Config (JSON)",
      code: COMMON_LOCAL,
    },
  },

  // Editor extensions
  {
    id: "cline",
    name: "Cline",
    group: "Editor extensions",
    summary: "Set type to streamableHttp; without it Cline falls back to the older SSE transport.",
    docs: "https://docs.cline.bot/mcp/configuring-mcp-servers",
    remote: {
      command: `cline mcp add kaaru ${MCP_URL} --transport http --yes`,
      where: "cline_mcp_settings.json (MCP Servers › Configure)",
      code: j({ mcpServers: { kaaru: { type: "streamableHttp", url: MCP_URL } } }),
    },
    local: {
      command: `cline mcp add kaaru --yes -- ${LOCAL_CMD}`,
      where: "cline_mcp_settings.json (MCP Servers › Configure)",
      code: COMMON_LOCAL,
    },
  },
  {
    id: "roo-code",
    name: "Roo Code",
    group: "Editor extensions",
    summary: "A remote server needs type streamable-http, or Roo rejects it.",
    docs: "https://roocodeinc.github.io/Roo-Code/features/mcp/using-mcp-in-roo",
    remote: { where: ".roo/mcp.json (or Edit Global MCP)", code: j({ mcpServers: { kaaru: { type: "streamable-http", url: MCP_URL } } }) },
    local: { where: ".roo/mcp.json (or Edit Global MCP)", code: COMMON_LOCAL },
  },
  {
    id: "continue",
    name: "Continue",
    group: "Editor extensions",
    summary: "YAML in config.yaml. Continue also reads Claude-style JSON files dropped into .continue/mcpServers/.",
    docs: "https://docs.continue.dev/customize/deep-dives/mcp",
    remote: {
      where: "~/.continue/config.yaml",
      code: `mcpServers:\n  - name: kaaru\n    type: streamable-http\n    url: ${MCP_URL}`,
    },
    local: {
      where: "~/.continue/config.yaml",
      code: `mcpServers:\n  - name: kaaru\n    type: stdio\n    command: npx\n    args: ["-y", "kaaru", "mcp"]`,
    },
  },

  // Apps
  {
    id: "claude-desktop",
    name: "Claude Desktop",
    group: "Apps",
    summary: "Remote works as a custom connector on every plan, Free included. Local goes in the config file.",
    docs: "https://support.claude.com/en/articles/11175166-getting-started-with-custom-connectors-using-remote-mcp",
    remote: {
      steps: ["Open Customize › Connectors and choose Add › Add custom connector.", `Paste ${MCP_URL} and choose No sign-in.`],
      note: "Team and Enterprise admins add it under Organization settings › Connectors.",
    },
    local: {
      where: "~/Library/Application Support/Claude/claude_desktop_config.json (Windows: %APPDATA%\\Claude\\)",
      code: COMMON_LOCAL,
      note: "Restart Claude Desktop after saving.",
    },
  },
  {
    id: "chatgpt",
    name: "ChatGPT",
    group: "Apps",
    summary: "Remote only, on the web. ChatGPT adds MCP servers as plugins.",
    docs: "https://developers.openai.com/api/docs/guides/developer-mode",
    remote: {
      steps: [
        "Open chatgpt.com/plugins, choose + and then Add custom MCP server.",
        `Name it Kaaru, paste ${MCP_URL} and set authentication to No authentication.`,
        "Accept the notice and choose Create as a plugin.",
      ],
      note: "Which plans can add custom servers varies; check your workspace settings.",
    },
  },
  {
    id: "lm-studio",
    name: "LM Studio",
    group: "Apps",
    summary: "One-click install, or Program › Install › Edit mcp.json.",
    docs: "https://lmstudio.ai/docs/app/mcp",
    remote: {
      install: { href: `https://lmstudio.ai/install-mcp?name=kaaru&config=${encodeURIComponent(b64(REMOTE_INNER))}`, label: "Add to LM Studio" },
      where: "~/.lmstudio/mcp.json",
      code: COMMON_REMOTE,
    },
    local: {
      install: { href: `https://lmstudio.ai/install-mcp?name=kaaru&config=${encodeURIComponent(b64(LOCAL_INNER))}`, label: "Add to LM Studio" },
      where: "~/.lmstudio/mcp.json",
      code: COMMON_LOCAL,
    },
  },
]

/** The shape most tools accept, for anything not listed. */
export const GENERIC = { remote: COMMON_REMOTE, local: COMMON_LOCAL }
