/**
 * Sub-agents (https://docs.copilotkit.ai/vue/built-in-agent/multi-agent/subagents).
 *
 * `subagentRoles` and `buildSubagentTools` are copied from the doc, with
 * two changes it asks for or forces:
 *  - `forwardingFetch` / "../header-forwarding" is dropped, as the page says
 *    to leave it out of your app.
 *  - `openaiText` comes from `@tanstack/ai-openai`; the doc imports it from
 *    "../openai-text", a showcase-internal file that is not published.
 *
 * The page does not show the supervisor agent. It is the TanStack factory
 * from the "Use any model router" page's "With Tools" tab, with the
 * delegation tools added. The doc also says the agent loop emits a
 * STATE_DELTA setting `/delegations` after each delegation; nothing here
 * writes it, so the frontend log shows whether that actually happens.
 */
import { z } from "zod";
import { chat, toolDefinition } from "@tanstack/ai";
import { openaiText } from "@tanstack/ai-openai";
import { BuiltInAgent, convertInputToTanStackAI } from "@copilotkit/runtime/v2";

// --- copied from the doc ----------------------------------------------------
const subagentRoles = [
  {
    id: "research_agent",
    systemPrompt:
      "You are a research sub-agent. Given a topic, produce a concise " +
      "bulleted list of 3-5 key facts. No preamble, no closing.",
  },
  {
    id: "writing_agent",
    systemPrompt:
      "You are a writing sub-agent. Given a brief and optional source " +
      "facts, produce a polished 1-paragraph draft. Be clear and " +
      "concrete. No preamble.",
  },
  {
    id: "critique_agent",
    systemPrompt:
      "You are an editorial critique sub-agent. Given a draft, give " +
      "2-3 crisp, actionable critiques. No preamble.",
  },
] as const;

const MAX_CRITIQUE_ITERATIONS = 1;

export function buildSubagentTools(parentAbortController: AbortController) {
  let critiqueCalls = 0;

  return subagentRoles.map((role) =>
    toolDefinition({
      name: role.id,
      description: `Delegate a task to the ${role.id.replace(/_/g, " ")}.`,
      inputSchema: z.object({
        task: z.string().describe(`Task description for the ${role.id.replace(/_/g, " ")}`),
      }),
    }).server(async ({ task }) => {
      if (role.id === "critique_agent") {
        critiqueCalls += 1;
        if (critiqueCalls > MAX_CRITIQUE_ITERATIONS) {
          return {
            role: role.id,
            text: "Critique already provided for this draft; skipping further review.",
          };
        }
      }
      // @ts-expect-error Doc sample omits `threadId`, which @tanstack/ai 1.7 types require (README known issues).
      const text = await chat({
        adapter: openaiText("gpt-6-luna"),
        messages: [{ role: "user", content: task }],
        systemPrompts: [role.systemPrompt],
        abortController: parentAbortController,
        stream: false,
      });
      return { role: role.id, text };
    }),
  );
}
// ---------------------------------------------------------------------------

const SUPERVISOR =
  "You are a supervisor. For writing requests, call research_agent first, then " +
  "writing_agent with the facts, then critique_agent once, then give the final answer.";

export function subagentAgents() {
  return {
    subagents: new BuiltInAgent({
      type: "tanstack",
      factory: ({ input, abortController }) => {
        const { messages, systemPrompts, tools } = convertInputToTanStackAI(input);
        systemPrompts.unshift(SUPERVISOR);
        // @ts-expect-error Doc sample omits `threadId`, which @tanstack/ai 1.7 types require (README known issues).
        return chat({
          adapter: openaiText("gpt-6-luna"),
          messages,
          systemPrompts,
          tools: [...tools, ...buildSubagentTools(abortController)],
          abortController,
        });
      },
    }),
  };
}
