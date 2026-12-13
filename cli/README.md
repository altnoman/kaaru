# kaaru

Add Kaaru components to your project with one command.

Kaaru is a component library for AI agents. Each part of an interface (sidebar, top bar, KPI tile, table, gauge, heatmap and 18 more categories) comes in many looks that all take the same props. An agent, or you, picks the look that fits and copies it in. Swapping one look for another never touches your data.

Browse every component: **https://kaaru-components-lib.vercel.app** · Source: [github.com/rakibulism/kaaru](https://github.com/rakibulism/kaaru)

## Use

```bash
npx kaaru list
```

```bash
npx kaaru list gauge
```

```bash
npx kaaru search dark gauge
```

```bash
npx kaaru info balance/multiplex
```

```bash
npx kaaru add sidebar/hookflash kpi/hookflash
```

```bash
npx kaaru mcp
```

`search` finds variants by name, project, look (light, dark, compact…), typeface or use. Add `--json` for a machine-readable list with each result's `add` command, and `--limit <n>` to show more than 20.

`add` copies each component and its category's shared props into `components/kaaru/<category>/`, then prints the dependencies to install. Run it again with `--force` to overwrite files you already have.

| Option | What it does |
|---|---|
| `--dir <folder>` | Copy into another folder instead of `components/kaaru` (for `mcp`, the default folder of `add_components`) |
| `--registry <url or folder>` | Use another registry, such as a local build (also `KAARU_REGISTRY`) |
| `--force` | Overwrite existing files |
| `--limit <n>` | How many search results to show (default 20) |
| `--json` | Print search results as JSON |

## MCP server

Agents that speak the Model Context Protocol can browse and add components directly.

With nothing to install, connect to the catalog's read-only endpoint:

```bash
claude mcp add --transport http kaaru https://kaaru-components-lib.vercel.app/mcp
```

Or run the server locally on stdio, which can also write components into your project:

```bash
claude mcp add kaaru -- npx -y kaaru mcp
```

### Other tools

Most clients take this in their MCP config (`mcp.json`, `mcp_config.json`, settings):

```json
{ "mcpServers": { "kaaru": { "url": "https://kaaru-components-lib.vercel.app/mcp" } } }
```

```json
{ "mcpServers": { "kaaru": { "command": "npx", "args": ["-y", "kaaru", "mcp"] } } }
```

Keys differ in a few tools: Gemini CLI uses `httpUrl`, Cline wants `"type": "streamableHttp"`, Roo Code `"type": "streamable-http"`, Zed `context_servers`, opencode `mcp.servers` and Codex TOML. The exact setup for 21 tools, including Grok Build (Cursor), VS Code, Devin Desktop (Windsurf), Zed, JetBrains, Codex, Gemini CLI, Copilot CLI, Cline, Claude Desktop, ChatGPT and LM Studio, with one-click installs where the tool has them, is at https://kaaru-components-lib.vercel.app/connect.

`kaaru mcp` takes `--registry` (or `KAARU_REGISTRY`) like the other commands, and `--dir` to change the default folder for `add_components`.

| Tool | What it does |
|---|---|
| `list_categories` | Every category with its group, purpose and variant count |
| `list_looks` | Every look (family of variants that share one style) with counts, light/dark split, density and typeface |
| `search_components` | The same ranking as `kaaru search`, with optional `theme`, `density`, `category`, `family` and `limit` |
| `get_component` | One variant's look, use and avoid notes, typeface, dependencies, its category's props type and the add command |
| `get_component_code` | The files with their license headers and the packages to install, to paste without the CLI |
| `add_components` | Local only. Writes variants into `components/kaaru/` (or `dir`) like `kaaru add`, and returns the install command |

## What the components need

- React 19 and StyleX, with the StyleX Babel and PostCSS plugins set up in your app.
- Icons from Hugeicons (`@hugeicons/react`, `@hugeicons/core-free-icons`). Some charts use `d3-shape`.
- Each component inherits your app's font. `npx kaaru info` names the typeface it was designed with.

## For agents

Read https://kaaru-components-lib.vercel.app/llms.txt for every category's props and every variant's look, tags and "use when" notes. The same data is in `/registry.json`, and the MCP server above serves it as tools.

## License

Apache-2.0. See `LICENSE` and `NOTICE`.

Made by [Rakibul Islam](https://rakibulism.space).
