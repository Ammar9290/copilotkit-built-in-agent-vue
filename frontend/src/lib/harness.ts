/**
 * Helpers for the harness-only panels (probes, raw endpoint calls). Nothing
 * here is CopilotKit API: it is test instrumentation around the doc samples.
 */
import { RUNTIME_URL } from "@/config";

/** Origin of the runtime server, e.g. http://localhost:8200. */
export const RUNTIME_ORIGIN = new URL(RUNTIME_URL).origin;

/** The extra runtimes server.ts mounts next to /api/copilotkit. */
export const RUNTIME_SINGLE_URL = `${RUNTIME_URL}-single`;
export const RUNTIME_SUPERSEDE_URL = `${RUNTIME_URL}-supersede`;
export const RUNTIME_SQLITE_URL = `${RUNTIME_URL}-sqlite`;

/** The stand-in remote AG-UI server (backend/harness/remote-agui-server.ts). */
export const REMOTE_AGUI_URL = `${new URL(RUNTIME_URL).protocol}//${new URL(RUNTIME_URL).hostname}:8481/`; // CHANGED: harness port (doc: 8000), QA-RULES §4

export async function harness<T = unknown>(path: string): Promise<T> {
  const res = await fetch(`${RUNTIME_ORIGIN}/harness/${path}`);
  return (await res.json()) as T;
}

export interface RawResponse {
  status: number;
  contentType: string;
  body: string;
  ms: number;
}

/** fetch() that never throws and keeps the raw status and body. */
export async function raw(url: string, init?: RequestInit): Promise<RawResponse> {
  const t0 = performance.now();
  try {
    const res = await fetch(url, init);
    return {
      status: res.status,
      contentType: res.headers.get("content-type") ?? "",
      body: await res.text(),
      ms: Math.round(performance.now() - t0),
    };
  } catch (e) {
    return { status: 0, contentType: "", body: `fetch failed: ${(e as Error).message}`, ms: Math.round(performance.now() - t0) };
  }
}

export function runAgentInput(threadId: string, content = "hello") {
  return {
    threadId,
    runId: crypto.randomUUID(),
    messages: [{ id: crypto.randomUUID(), role: "user", content }],
    tools: [],
    context: [],
    state: {},
    forwardedProps: {},
  };
}
