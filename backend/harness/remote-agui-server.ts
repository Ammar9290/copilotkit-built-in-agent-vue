/**
 * A stand-in for the "agent that runs on a remote AG-UI server" in the
 * Connect AG-UI agents and Copilot Runtime docs, which register
 * `new HttpAgent({ url: "http://localhost:8000/" })`.
 *
 * It listens on :8000, accepts an AG-UI RunAgentInput, runs a BuiltInAgent,
 * and streams the AG-UI events back as SSE. It also keeps the headers of the
 * last request, so the Copilot Runtime page can show which inbound headers
 * the runtime forwarded to the agent.
 */
import { createServer, type IncomingHttpHeaders } from "node:http";
import { EventEncoder } from "@ag-ui/encoder";
import type { RunAgentInput } from "@ag-ui/client";
import { BuiltInAgent } from "@copilotkit/runtime/v2";
import { MODEL } from "../agents/basics.js";

export const REMOTE_AGUI_PORT = 8481; // CHANGED: harness port (doc: 8000), QA-RULES §4
export const remoteAguiSeen: { at?: string; headers?: IncomingHttpHeaders; runs: number } = { runs: 0 };

export function startRemoteAguiServer() {
  createServer(async (req, res) => {
    // CORS so the Copilot Runtime page's direct `agents__unsafe_dev_only`
    // sample can reach this "remote agent" from the browser. Allowing CORS
    // is the remote agent's job, not CopilotKit's.
    res.setHeader("access-control-allow-origin", "*");
    res.setHeader("access-control-allow-headers", "*");
    res.setHeader("access-control-allow-methods", "POST, GET, OPTIONS");
    if (req.method === "OPTIONS") {
      res.writeHead(204).end();
      return;
    }
    if (req.method !== "POST") {
      res.writeHead(200, { "content-type": "text/plain" }).end("remote AG-UI server (POST a RunAgentInput)");
      return;
    }
    remoteAguiSeen.at = new Date().toISOString();
    remoteAguiSeen.headers = req.headers;
    remoteAguiSeen.runs++;

    const chunks: Buffer[] = [];
    for await (const c of req) chunks.push(c as Buffer);
    const input = JSON.parse(Buffer.concat(chunks).toString("utf8")) as RunAgentInput;

    const encoder = new EventEncoder({ accept: req.headers.accept });
    res.writeHead(200, { "content-type": encoder.getContentType(), "cache-control": "no-cache" });

    const agent = new BuiltInAgent({
      model: MODEL,
      prompt: "You are an agent served from a separate AG-UI server on port 8481. Say so if asked who you are.",
    });
    agent.run(input).subscribe({
      next: (event) => res.write(encoder.encode(event)),
      error: (err) => {
        console.error("[remote AG-UI :8481]", err);
        res.end();
      },
      complete: () => res.end(),
    });
  }).listen(REMOTE_AGUI_PORT, () => {
    console.log(`  remote AG-UI agent: http://localhost:${REMOTE_AGUI_PORT}/`);
  });
}
