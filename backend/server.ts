/**
 * Copilot Runtime for the CopilotKit + Vue (Built-in Agent) test suite.
 *
 * The shape is the Vue quickstart's (https://docs.copilotkit.ai/vue/built-in-agent):
 * a plain `node:http` server, `createCopilotNodeListener` at /api/copilotkit,
 * and `cors: true`, because Vite (:5173) and the runtime (:8200) run on
 * different origins.
 *
 * One process also hosts what the Runtime pages need side by side:
 *   /api/copilotkit            main runtime, multi-route (every page)
 *   /api/copilotkit-single     the same runtime, `mode: "single-route"` (Runtime HTTP endpoints)
 *   /api/copilotkit-supersede  InMemoryAgentRunner({ onConcurrentRun: "supersede" }) (AgentRunner)
 *   /api/copilotkit-sqlite     SqliteAgentRunner({ dbPath: "./data/threads.db" }) (AgentRunner)
 *   /api/copilotkit-genui-transports  `generativeUI: true` (Components and surfaces › Transports)
 *   /mcp/staging, /mcp/production   local MCP servers (MCP Servers)
 *   /harness/*                 read-only probes for the test pages
 * plus a stand-in remote AG-UI agent on :8000 (Connect AG-UI agents).
 */
import { config as loadEnv } from "dotenv";
import { createServer, type ServerResponse } from "node:http";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

// backend/.env first, then the repo-root .env (see .env.example). dotenv never
// overrides a variable that is already set, so backend/.env wins on conflicts.
loadEnv({ path: fileURLToPath(new URL("./.env", import.meta.url)), quiet: true });
loadEnv({ path: fileURLToPath(new URL("../.env", import.meta.url)), quiet: true });

import { BuiltInAgent, CopilotRuntime, InMemoryAgentRunner } from "@copilotkit/runtime/v2";
import { createCopilotNodeListener } from "@copilotkit/runtime/v2/node";
import { SqliteAgentRunner } from "@copilotkit/sqlite-runner";
import { buildAgents } from "./agents/index.js";
import { MODEL } from "./agents/basics.js";
import { MyRunner, runnerStats, slowAgent } from "./agents/runtime.js";
import { mcpClientStats, startMcpClientWarmup } from "./agents/mcp.js";
import { MODEL_AGENTS, urlDownloadConstructionChecks } from "./agents/models.js";
import { handleMcpRequest, mcpCallLog } from "./harness/mcp-test-server.js";
import { remoteAguiSeen, startRemoteAguiServer } from "./harness/remote-agui-server.js";

const port = Number(process.env.PORT ?? 8200);

// ── Main runtime ─────────────────────────────────────────────────────────────
const runtime = new CopilotRuntime({
  agents: buildAgents(port),
  // AgentRunner page: the doc's MyRunner (extends InMemoryAgentRunner) with
  // the "Bounding in-memory history" limits.
  runner: new MyRunner({
    maxThreads: 200,
    maxRunsPerThread: 50,
    maxBytes: 128 * 1024 ** 2, // 128 MiB
  }),
  // Copilot Runtime page, "Configuring the policy": strip two extra headers
  // on top of the default denylist.
  forwardHeaders: {
    deny: ["x-internal-debug"],
    denyPrefixes: ["x-acme-"],
  },
});

// ── Runtimes for the AgentRunner page ────────────────────────────────────────
// "Handling a second run on a busy thread". Passing only onConcurrentRun
// leaves the process-global in-memory limits alone (per the doc).
const supersedeRuntime = new CopilotRuntime({
  agents: { default: new BuiltInAgent({ model: MODEL }), slow: slowAgent() },
  runner: new InMemoryAgentRunner({ onConcurrentRun: "supersede" }),
});

mkdirSync(fileURLToPath(new URL("./data", import.meta.url)), { recursive: true });
const sqliteRuntime = new CopilotRuntime({
  agents: { default: new BuiltInAgent({ model: "openai/gpt-6-luna" }) },
  runner: new SqliteAgentRunner({ dbPath: "./data/threads.db" }),
});

// ADDED 2026-12-08: Components and surfaces › Transports (React sidebar, Vue tab), "Tool transport":
// the runtime option `generativeUI: true` adds render_ui to every run. The page's snippet is
// `new CopilotRuntime({ agents: { default: agent }, generativeUI: true })`; `agent` is the quickstart's.
const genuiTransportsRuntime = new CopilotRuntime({
  agents: { default: new BuiltInAgent({ model: MODEL, prompt: "You are a helpful assistant for a Vue app." }) },
  generativeUI: true,
});

// ── Handlers ─────────────────────────────────────────────────────────────────
const handlers: [string, ReturnType<typeof createCopilotNodeListener>][] = [
  ["/api/copilotkit-single", createCopilotNodeListener({ runtime, basePath: "/api/copilotkit-single", mode: "single-route", cors: true })],
  ["/api/copilotkit-supersede", createCopilotNodeListener({ runtime: supersedeRuntime, basePath: "/api/copilotkit-supersede", cors: true })],
  ["/api/copilotkit-sqlite", createCopilotNodeListener({ runtime: sqliteRuntime, basePath: "/api/copilotkit-sqlite", cors: true })],
  // ADDED 2026-12-08: Components and surfaces › Transports (generativeUI: true).
  ["/api/copilotkit-genui-transports", createCopilotNodeListener({ runtime: genuiTransportsRuntime, basePath: "/api/copilotkit-genui-transports", cors: true })],
  ["/api/copilotkit", createCopilotNodeListener({ runtime, basePath: "/api/copilotkit", cors: true })],
];

function json(res: ServerResponse, body: unknown, status = 200) {
  res.writeHead(status, {
    "content-type": "application/json",
    "access-control-allow-origin": "*",
  });
  res.end(JSON.stringify(body, null, 2));
}

const KEY_NAMES = ["OPENAI_API_KEY", "ANTHROPIC_API_KEY", "GOOGLE_API_KEY", "MINIMAX_API_KEY", "OPENROUTER_API_KEY", "MY_OPENAI_KEY"];

createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${port}`);
  const path = url.pathname;

  // Local MCP servers.
  if (path === "/mcp/staging" || path === "/mcp/production") {
    void handleMcpRequest(path.endsWith("staging") ? "staging" : "production", req, res).catch((e) => {
      console.error("[mcp]", e);
      if (!res.headersSent) json(res, { error: String(e) }, 500);
    });
    return;
  }

  // Harness probes (read-only, for the test pages).
  if (path.startsWith("/harness/")) {
    if (req.method === "OPTIONS") {
      res.writeHead(204, { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }).end();
      return;
    }
    switch (path) {
      case "/harness/env":
        return json(res, {
          keys: Object.fromEntries(KEY_NAMES.map((k) => [k, Boolean(process.env[k])])),
          openaiBaseUrl: process.env.OPENAI_BASE_URL ?? null,
          modelAgents: Object.fromEntries(Object.entries(MODEL_AGENTS).map(([id, a]) => [id, { label: a.label, needs: a.needs }])),
        });
      case "/harness/runner":
        return json(res, runnerStats);
      case "/harness/mcp":
        return json(res, { calls: mcpCallLog, client: mcpClientStats });
      case "/harness/remote-agui":
        return json(res, remoteAguiSeen);
      case "/harness/url-download":
        return json(res, urlDownloadConstructionChecks());
      case "/harness/echo-llm": {
        // Plain-text streaming "LLM" for the factory page's Custom quick start.
        res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
        const words = "Hello from the custom LLM backend. This text was streamed by plain fetch.".split(" ");
        let i = 0;
        const timer = setInterval(() => {
          if (i >= words.length) {
            clearInterval(timer);
            res.end();
            return;
          }
          res.write(words[i++] + " ");
        }, 80);
        return;
      }
      default:
        return json(res, { error: "unknown harness route" }, 404);
    }
  }

  const match = handlers.find(([base]) => path === base || path.startsWith(base + "/"));
  if (match) return match[1](req, res);
  json(res, { error: `No route for ${path}` }, 404);
}).listen(port, () => {
  console.log(`Copilot Runtime listening at http://localhost:${port}/api/copilotkit`);
  for (const [base] of handlers.slice(0, -1)) console.log(`  also:              http://localhost:${port}${base}`);
  console.log(`  model:             ${MODEL}`);
  for (const key of KEY_NAMES) console.log(`  ${key.padEnd(19)}${process.env[key] ? "set" : "not set"}`);
  startMcpClientWarmup(port);
  startRemoteAguiServer();
});
