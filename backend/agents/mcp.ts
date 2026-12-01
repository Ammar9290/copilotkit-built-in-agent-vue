/**
 * MCP Servers (https://docs.copilotkit.ai/vue/built-in-agent/mcp-servers).
 *
 * The doc's URLs are placeholders, so they point at the local test servers
 * in harness/mcp-test-server.ts. Everything else follows the doc samples:
 * named servers whose `search` tools collide, an own `getUser` tool that
 * collides with the production MCP copy, and a cached `mcpClients` provider.
 */
import { z } from "zod";
import { BuiltInAgent, defineTool } from "@copilotkit/runtime/v2";
import { createMCPClient } from "@ai-sdk/mcp";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { MODEL } from "./basics.js";

export const mcpUrl = (port: number, name: string) => `http://localhost:${port}/mcp/${name}`;

// "Combining with server tools"
const customTool = defineTool({
  name: "getUser",
  description: "Get the current user",
  parameters: z.object({}),
  execute: async () => {
    return { name: "Jane", role: "Admin" };
  },
});

// "Tool caching": the doc builds the client and starts warm-up at module
// load. The local server is not listening yet at that point, so warm-up
// starts from server.ts once it is (`startMcpClientWarmup`).
type MCPClient = Awaited<ReturnType<typeof createMCPClient>>;
let cachedTools: Awaited<ReturnType<MCPClient["tools"]>> | null = null;
let warmupPromise: Promise<void> | null = null;
export const mcpClientStats = { toolsCalls: 0, fetchedFromServer: 0 };

export function startMcpClientWarmup(port: number) {
  warmupPromise = (async () => {
    const transport = new StreamableHTTPClientTransport(new URL(mcpUrl(port, "staging")));
    const client = await createMCPClient({ transport });
    mcpClientStats.fetchedFromServer++;
    cachedTools = await client.tools();
  })();
  warmupPromise.catch((e) => console.error("[harness] MCP client warm-up failed:", e));
}

const provider = {
  async tools() {
    mcpClientStats.toolsCalls++;
    if (cachedTools) return cachedTools;
    await warmupPromise;
    return cachedTools!;
  },
};

export function mcpAgents(port: number) {
  return {
    // "Tool name collisions" + "Combining with server tools".
    "mcp-servers": new BuiltInAgent({
      model: MODEL,
      maxSteps: 5,
      tools: [customTool],
      mcpServers: [
        { type: "http", url: mcpUrl(port, "staging"), name: "staging" },
        { type: "http", url: mcpUrl(port, "production"), name: "production" },
      ],
    }),
    // "User-managed MCP clients" with the "Tool caching" provider.
    "mcp-clients": new BuiltInAgent({
      model: MODEL,
      maxSteps: 5,
      mcpClients: [provider],
    }),
    // "If a server cannot connect … the agent skips that server for the run."
    "mcp-unreachable": new BuiltInAgent({
      model: MODEL,
      maxSteps: 5,
      mcpServers: [
        { type: "http", url: "http://localhost:9/mcp", name: "offline" },
        { type: "http", url: mcpUrl(port, "staging"), name: "staging" },
      ],
    }),
  };
}
