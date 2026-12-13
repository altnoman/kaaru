// Builds Kaaru's MCP server from the shared tools. The catalog's /mcp route and `kaaru mcp`
// both call this, each with its own way to read the registry.
import { McpServer, fromJsonSchema } from "@modelcontextprotocol/server"
import { INSTRUCTIONS, kaaruTools } from "./tools.js"

/**
 * @param {{ loadManifest: () => Promise<any>, loadItem: (id: string) => Promise<any>, addComponents?: (opts: { ids: string[], dir?: string, force?: boolean }) => Promise<any> }} ctx
 * @param {{ version: string }} info
 */
export function createKaaruServer(ctx, { version }) {
  const server = new McpServer(
    { name: "kaaru", title: "Kaaru components", version, websiteUrl: "https://kaaru-components-lib.vercel.app" },
    { capabilities: { tools: {} }, instructions: INSTRUCTIONS },
  )
  for (const tool of kaaruTools(ctx)) {
    server.registerTool(
      tool.name,
      { title: tool.title, description: tool.description, inputSchema: fromJsonSchema(tool.inputSchema), annotations: tool.annotations },
      async (args) => {
        try {
          return { content: [{ type: "text", text: await tool.run(args ?? {}) }] }
        } catch (err) {
          return { isError: true, content: [{ type: "text", text: err instanceof Error ? err.message : String(err) }] }
        }
      },
    )
  }
  return server
}
