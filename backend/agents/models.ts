/**
 * Model Selection (https://docs.copilotkit.ai/vue/built-in-agent/model-selection)
 * and Advanced Configuration (…/advanced-configuration).
 *
 * One agent per doc sample, so each can be exercised from the browser on
 * its own. Providers without a key in the environment are still registered;
 * their runs fail, which is the honest result.
 */
import { z } from "zod";
import { createOpenAI } from "@ai-sdk/openai";
import { streamText } from "ai"; // ADDED: AI SDK factory sample (createSafeUrlDownload)
import {
  BuiltInAgent,
  defineTool,
  convertMessagesToVercelAISDKMessages, // ADDED: harness glue for the factory sample
  createSafeUrlDownload,
} from "@copilotkit/runtime/v2";
import { MODEL } from "./basics.js";

// The Custom Models samples. The doc's "my-fine-tuned-model" and
// "provider-model-id" are placeholders; gpt-6-luna stands in for both.
const openai = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});
const provider = createOpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://api.openai.com/v1",
});
const openrouter = createOpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

/** Model Selection page, in the order its sections appear. */
export const MODEL_AGENTS: Record<string, { label: string; needs: string; build: () => BuiltInAgent }> = {
  "model-openai": { label: '"openai:gpt-6-luna"', needs: "OPENAI_API_KEY", build: () => new BuiltInAgent({ model: "openai:gpt-6-luna" }) },
  "model-openai-slash": { label: '"openai/gpt-6-luna" (slash form)', needs: "OPENAI_API_KEY", build: () => new BuiltInAgent({ model: "openai/gpt-6-luna" }) },
  "model-anthropic": { label: '"anthropic:claude-sonnet-4-6"', needs: "ANTHROPIC_API_KEY", build: () => new BuiltInAgent({ model: "anthropic:claude-sonnet-4-6" }) },
  "model-google": { label: '"google:gemini-3.8-flash"', needs: "GOOGLE_API_KEY", build: () => new BuiltInAgent({ model: "google:gemini-3.8-flash" }) },
  "model-minimax": { label: '"minimax:MiniMax-M3"', needs: "MINIMAX_API_KEY", build: () => new BuiltInAgent({ model: "minimax:MiniMax-M3" }) },
  "model-apikey": {
    label: "apiKey: process.env.MY_OPENAI_KEY",
    needs: "MY_OPENAI_KEY",
    build: () =>
      new BuiltInAgent({
        model: "openai:gpt-6-luna",
        apiKey: process.env.MY_OPENAI_KEY,
      }),
  },
  "model-aisdk-instance": { label: 'createOpenAI()("gpt-6-luna")', needs: "OPENAI_API_KEY", build: () => new BuiltInAgent({ model: openai("gpt-6-luna") }) },
  "model-aisdk-chat": { label: 'createOpenAI({ baseURL }).chat("gpt-6-luna")', needs: "OPENAI_API_KEY", build: () => new BuiltInAgent({ model: provider.chat("gpt-6-luna") }) },
  "model-openrouter": {
    label: 'openrouter.chat("anthropic/claude-sonnet-4-6")',
    needs: "OPENROUTER_API_KEY",
    build: () => new BuiltInAgent({ model: openrouter.chat("anthropic/claude-sonnet-4-6") }),
  },
  // "To let each request pick the model, add overridableProperties: ["model"]"
  "model-overridable": {
    label: 'overridableProperties: ["model"]',
    needs: "key of the model the browser names",
    build: () => new BuiltInAgent({ model: "openai:gpt-6-luna", overridableProperties: ["model"] }),
  },
};

const searchDocs = defineTool({
  name: "searchDocs",
  description: "Search the documentation for relevant articles",
  parameters: z.object({ query: z.string().describe("The search query") }),
  execute: async ({ query }) => ({ results: [`Article about ${query}`], count: 1 }),
});

/** Advanced Configuration page, in the order its sections appear. */
export const ADVANCED_AGENTS: Record<string, { label: string; build: () => BuiltInAgent }> = {
  "adv-tool-choice": {
    label: 'toolChoice: { type: "tool", toolName: "searchDocs" }',
    build: () =>
      new BuiltInAgent({
        model: MODEL,
        tools: [searchDocs],
        toolChoice: { type: "tool", toolName: "searchDocs" }, // Force a specific tool
      }),
  },
  "adv-system-prompt": {
    label: "prompt: Acme Corp support agent",
    build: () =>
      new BuiltInAgent({
        model: MODEL,
        prompt:
          "You are a customer support agent for Acme Corp. Be concise and helpful. Always check the knowledge base before answering.",
      }),
  },
  "adv-generation": {
    label: 'temperature 0.7 … stopSequences ["END"], seed 42',
    build: () =>
      new BuiltInAgent({
        model: MODEL,
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 4096,
        presencePenalty: 0.1,
        frequencyPenalty: 0.1,
        stopSequences: ["END"],
        seed: 42,
        maxRetries: 3,
      }),
  },
  "adv-provider-openai": {
    label: 'providerOptions.openai.reasoningEffort = "high"',
    build: () =>
      new BuiltInAgent({
        model: MODEL,
        providerOptions: {
          openai: { reasoningEffort: "high" },
        },
      }),
  },
  "adv-provider-anthropic": {
    label: "providerOptions.anthropic.thinking = adaptive",
    build: () =>
      new BuiltInAgent({
        model: "anthropic:claude-sonnet-4-6",
        providerOptions: {
          anthropic: { thinking: { type: "adaptive" }, effort: "high" },
        },
      }),
  },
  "adv-overridable": {
    label: 'overridableProperties: ["model", "temperature", "prompt"]',
    build: () =>
      new BuiltInAgent({
        model: MODEL,
        temperature: 0.5,
        overridableProperties: ["model", "temperature", "prompt"],
      }),
  },
  "adv-forwarding": {
    label: "forwardSystemMessages + forwardDeveloperMessages",
    build: () =>
      new BuiltInAgent({
        model: MODEL,
        forwardSystemMessages: true,
        forwardDeveloperMessages: true,
      }),
  },
  "adv-url-download": {
    label: "urlDownload: { allowedHosts, maxBytes }",
    build: () =>
      new BuiltInAgent({
        model: MODEL,
        urlDownload: {
          allowedHosts: ["cdn.example.com", "*.example-uploads.com"],
          maxBytes: 10 * 1024 * 1024,
        },
      }),
  },
  // ADDED: doc sample "In AI SDK factory mode … Pass the same downloader"
  // (added to the page by 2026-12-02). The doc elides the rest of the
  // streamText() call as "// ..."; model + messages are harness glue.
  "adv-url-download-factory": {
    label: "factory: experimental_download: createSafeUrlDownload(...)",
    build: () =>
      new BuiltInAgent({
        type: "aisdk",
        factory: (ctx) =>
          streamText({
            model: openai("gpt-6-luna"), // CHANGED: fills the doc's "// ..."
            messages: convertMessagesToVercelAISDKMessages(ctx.input.messages), // CHANGED: fills the doc's "// ..."
            abortSignal: ctx.abortSignal,
            experimental_download: createSafeUrlDownload({ signal: ctx.abortSignal }),
          }),
      }),
  },
};

export function modelAgents() {
  const out: Record<string, BuiltInAgent> = {};
  for (const [id, a] of Object.entries(MODEL_AGENTS)) out[id] = a.build();
  for (const [id, a] of Object.entries(ADVANCED_AGENTS)) out[id] = a.build();
  return out;
}

/**
 * URL attachments: "Invalid options, including an unknown option name, throw
 * when the agent is created". Each case constructs an agent and reports
 * whether the constructor threw (served at GET /harness/url-download).
 */
export function urlDownloadConstructionChecks() {
  const cases: [string, unknown][] = [
    ["valid: allowedHosts + maxBytes", { allowedHosts: ["cdn.example.com"], maxBytes: 1024 }],
    ['"disabled"', "disabled"],
    ["entry with a scheme", { allowedHosts: ["https://cdn.example.com"] }],
    ["entry with a port", { allowedHosts: ["cdn.example.com:443"] }],
    ["wildcard over an IP (*.1.2.3.4)", { allowedHosts: ["*.1.2.3.4"] }],
    ["unknown option name", { allowedHostz: ["cdn.example.com"] }],
  ];
  return cases.map(([label, urlDownload]) => {
    try {
      new BuiltInAgent({ model: MODEL, urlDownload: urlDownload as never });
      return { label, threw: false };
    } catch (e) {
      return { label, threw: true, message: (e as Error).message };
    }
  });
}
