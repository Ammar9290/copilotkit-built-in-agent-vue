/**
 * Local MCP servers for the MCP Servers page.
 *
 * The doc points at placeholder hosts (my-mcp-server.example.com, staging /
 * prod). These two stand in for them so the documented behaviour can be
 * exercised: both expose `search`, so the agent must prefix the collision,
 * and `production` also exposes `getUser`, which collides with the agent's
 * own `getUser` tool (the doc says the agent's own tool keeps the name).
 *
 * Streamable HTTP, stateless: one McpServer + transport per request.
 */
import type { IncomingMessage, ServerResponse } from "node:http";
import { z } from "zod";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

export type McpServerName = "staging" | "production";

/** Every tool call the local servers received, newest first (shown in the UI). */
export const mcpCallLog: { at: string; server: McpServerName; tool: string; args: unknown }[] = [];

function record(server: McpServerName, tool: string, args: unknown) {
  mcpCallLog.unshift({ at: new Date().toISOString(), server, tool, args });
  mcpCallLog.length = Math.min(mcpCallLog.length, 50);
}

function buildServer(name: McpServerName) {
  const server = new McpServer({ name: `harness-${name}`, version: "1.0.0" });
  server.registerTool(
    "search",
    {
      description: `Search the ${name} knowledge base.`,
      inputSchema: { query: z.string() },
    },
    async ({ query }) => {
      record(name, "search", { query });
      return { content: [{ type: "text", text: JSON.stringify({ server: name, query, hits: [`${name} result for ${query}`] }) }] };
    },
  );
  if (name === "production") {
    server.registerTool(
      "getUser",
      { description: "Get the current user (production MCP copy).", inputSchema: {} },
      async () => {
        record(name, "getUser", {});
        return { content: [{ type: "text", text: JSON.stringify({ name: "MCP Jane", role: "Viewer", source: "production MCP" }) }] };
      },
    );
  }
  return server;
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : undefined;
}

export async function handleMcpRequest(name: McpServerName, req: IncomingMessage, res: ServerResponse) {
  const server = buildServer(name);
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on("close", () => {
    void transport.close();
    void server.close();
  });
  await server.connect(transport);
  const body = req.method === "POST" ? await readJson(req) : undefined;
  await transport.handleRequest(req, res, body);
}
