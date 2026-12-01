/**
 * Agents for the Basics, Generative UI and Interactivity pages.
 *
 * Each one is a plain config-mode BuiltInAgent, because that is all those
 * doc pages show on the backend. The ids are the ones the Vue doc samples
 * use (`default`, `my-agent`, `support`, `workspace`).
 */
import { BuiltInAgent } from "@copilotkit/runtime/v2";

/** The model string every doc page under /vue/built-in-agent uses. */
export const MODEL = "openai:gpt-6-luna";

export function basicAgents() {
  return {
    // Quickstart (https://docs.copilotkit.ai/vue/built-in-agent): copied as-is.
    // CopilotChat without an agent-id talks to this one, so it also serves
    // Slots, Frontend Tools, Components as Tools, Agent Read-Only Context and
    // HITL, whose doc samples render <CopilotChat /> with no agent-id.
    default: new BuiltInAgent({
      model: MODEL,
      prompt: "You are a helpful assistant for a Vue app.",
    }),

    // `agent-id="my-agent"`: Prebuilt Components, Headless UI, Headless Threads.
    // The docs never show this agent's backend; it is the quickstart agent
    // under the id those samples ask for.
    "my-agent": new BuiltInAgent({
      model: MODEL,
      prompt: "You are a helpful assistant for a Vue app.",
    }),

    // `agent-id="support"`: Threads Drawer.
    support: new BuiltInAgent({
      model: MODEL,
      prompt: "You are a customer support assistant. Keep replies short.",
    }),

    // `agentId: "workspace"`: Shared State. The doc's backend is
    // `new BuiltInAgent({ model, prompt: SYSTEM_PROMPT })` and declares
    // nothing else: config mode adds AGUISendStateSnapshot/Delta itself.
    // SYSTEM_PROMPT is not given on the page, so this one is ours.
    workspace: new BuiltInAgent({
      model: MODEL,
      prompt:
        "You share a workspace with the user. Its state has `notes` (string[]) and " +
        "`preferences.tone`. When the user asks you to add or change notes, update the state.",
    }),
  };
}
