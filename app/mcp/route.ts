// Kaaru's remote MCP endpoint (Streamable HTTP). Connect with:
//   claude mcp add --transport http kaaru https://kaaru-components-lib.vercel.app/mcp
import { mcpHandler } from "@/lib/mcp/server"

export const dynamic = "force-dynamic"

// Public, read-only data: any origin may call it, including browser-based MCP clients.
const cors = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, POST, DELETE, OPTIONS",
  "access-control-allow-headers": "content-type, accept, authorization, mcp-protocol-version, mcp-session-id, last-event-id",
  "access-control-expose-headers": "mcp-protocol-version, mcp-session-id",
}

async function handle(request: Request): Promise<Response> {
  // A person opening /mcp in a browser gets directions instead of a protocol error.
  if (request.method === "GET" && !(request.headers.get("accept") ?? "").includes("text/event-stream")) {
    const url = new URL(request.url)
    if ((request.headers.get("accept") ?? "").includes("text/html")) {
      return Response.redirect(new URL("/connect", url), 307)
    }
    return new Response(
      [
        "Kaaru MCP server (Streamable HTTP, read-only).",
        "",
        `Connect: claude mcp add --transport http kaaru ${url.origin}/mcp`,
        "Local, with add_components: claude mcp add kaaru -- npx -y kaaru mcp",
        "",
        "Tools: list_categories, list_looks, search_components, get_component, get_component_code.",
      ].join("\n"),
      { headers: { "content-type": "text/plain; charset=utf-8", ...cors } },
    )
  }
  const res = await mcpHandler.fetch(request)
  const headers = new Headers(res.headers)
  for (const [k, v] of Object.entries(cors)) headers.set(k, v)
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers })
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: cors })
}

export { handle as GET, handle as POST, handle as DELETE }
