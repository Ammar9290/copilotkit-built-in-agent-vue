/**
 * Agents and runners for the Backend › Runtime pages.
 */
import { EventType, HttpAgent, type BaseEvent } from "@ag-ui/client";
import { BuiltInAgent, InMemoryAgentRunner } from "@copilotkit/runtime/v2";

/**
 * Connect AG-UI agents: "register an agent that runs on a remote AG-UI
 * server". Copied as-is; harness/remote-agui-server.ts listens on :8000.
 */
export function aguiAgents() {
  return {
    my_agent: new HttpAgent({ url: "http://localhost:8481/" }), // CHANGED: harness port (doc: 8000), QA-RULES §4
  };
}

/**
 * A scripted agent that takes ~6 s and needs no model key. The AgentRunner
 * page uses it to start a second run on a busy thread.
 */
export function slowAgent() {
  return new BuiltInAgent({
    type: "custom",
    factory: async function* ({ abortSignal }) {
      const messageId = crypto.randomUUID();
      for (let i = 1; i <= 6; i++) {
        if (abortSignal.aborted) return;
        await new Promise((r) => setTimeout(r, 1000));
        yield {
          type: EventType.TEXT_MESSAGE_CHUNK,
          role: "assistant",
          messageId,
          delta: `tick ${i} `,
        } as BaseEvent;
      }
    },
  });
}

/** Calls seen by MyRunner, served at GET /harness/runner. */
export const runnerStats = { run: 0, connect: 0, lastRunThreadId: "", lastConnectThreadId: "" };

/**
 * "Extending a runner for a custom backend": the doc's MyRunner, counting
 * calls where the doc says to persist / re-hydrate.
 */
export class MyRunner extends InMemoryAgentRunner {
  override run(request: Parameters<InMemoryAgentRunner["run"]>[0]) {
    // persist request.threadId / input here, then delegate
    runnerStats.run++;
    runnerStats.lastRunThreadId = request.threadId;
    return super.run(request);
  }

  override connect(request: Parameters<InMemoryAgentRunner["connect"]>[0]) {
    // re-hydrate the thread from your store before re-attaching
    runnerStats.connect++;
    runnerStats.lastConnectThreadId = request.threadId;
    return super.connect(request);
  }
}
