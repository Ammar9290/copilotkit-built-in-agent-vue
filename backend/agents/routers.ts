/**
 * Use any model router / factory mode
 * (https://docs.copilotkit.ai/vue/built-in-agent/backend/custom-agent).
 *
 * One agent per tab of each example on the page, in page order. The factory
 * bodies are the doc's. Changes:
 *  - Each sample registers its agent as `default` on its own runtime. Here
 *    they share one runtime, so each gets an id instead.
 *  - The Custom quick start fetches the placeholder https://your-llm-api.com/chat.
 *    It fetches CUSTOM_LLM_URL, or the harness's plain-text streaming endpoint
 *    (/harness/echo-llm) when that is unset.
 */
import { z } from "zod";
import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";
import { chat, toolDefinition } from "@tanstack/ai";
import { openaiText } from "@tanstack/ai-openai";
import { anthropicText } from "@tanstack/ai-anthropic";
import { EventType, type BaseEvent } from "@ag-ui/client";
import {
  BuiltInAgent,
  convertInputToTanStackAI,
  convertMessagesToVercelAISDKMessages,
  convertToolsToVercelAITools,
} from "@copilotkit/runtime/v2";

/** Stand-in for the async-factory sample's `getApiKeyFromVault()`. */
async function getApiKeyFromVault() {
  return process.env.OPENAI_API_KEY ?? "";
}

export function routerAgents(port: number) {
  const customLlmUrl = process.env.CUSTOM_LLM_URL || `http://localhost:${port}/harness/echo-llm`;

  return {
    // ── Quick Start ────────────────────────────────────────────────────────
    "router-aisdk": new BuiltInAgent({
      type: "aisdk",
      factory: ({ input, abortSignal }) =>
        streamText({
          model: openai("gpt-6-luna"),
          messages: convertMessagesToVercelAISDKMessages(input.messages),
          abortSignal,
        }),
    }),

    "router-tanstack": new BuiltInAgent({
      type: "tanstack",
      factory: ({ input, abortController }) => {
        const { messages, systemPrompts } = convertInputToTanStackAI(input);
        // @ts-expect-error Doc sample omits `threadId`, which @tanstack/ai 1.7 types require (README known issues).
        return chat({
          adapter: openaiText("gpt-6-luna"),
          messages,
          systemPrompts,
          abortController,
        });
      },
    }),

    "router-custom": new BuiltInAgent({
      type: "custom",
      factory: async function* ({ input, abortSignal }) {
        const response = await fetch(customLlmUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: input.messages }),
          signal: abortSignal,
        });

        const reader = response.body!.getReader();
        const decoder = new TextDecoder();
        const messageId = crypto.randomUUID();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          yield {
            type: EventType.TEXT_MESSAGE_CHUNK,
            role: "assistant",
            messageId,
            delta: decoder.decode(value),
          } as BaseEvent;
        }
      },
    }),

    // Async factory ("The factory can be async").
    "router-async": new BuiltInAgent({
      type: "aisdk",
      factory: async ({ input, abortSignal }) => {
        const apiKey = await getApiKeyFromVault();
        // Doc-vs-types: @ai-sdk/openai 3.x's `openai(modelId)` takes one
        // argument, so the doc's `{ apiKey }` does not type-check. Kept as
        // written; the cast only lets it compile. See README known issues.
        return streamText({
          model: (openai as unknown as (id: string, opts: { apiKey: string }) => ReturnType<typeof openai>)("gpt-6-luna", { apiKey }),
          messages: convertMessagesToVercelAISDKMessages(input.messages),
          abortSignal,
        });
      },
    }),

    // ── With Tools ─────────────────────────────────────────────────────────
    "router-aisdk-tools": new BuiltInAgent({
      type: "aisdk",
      factory: ({ input, abortSignal }) => {
        const tools = convertToolsToVercelAITools(input.tools);
        return streamText({
          model: openai("gpt-6-luna"),
          messages: convertMessagesToVercelAISDKMessages(input.messages),
          tools,
          abortSignal,
        });
      },
    }),

    "router-tanstack-tools": new BuiltInAgent({
      type: "tanstack",
      factory: ({ input, abortController }) => {
        const getWeather = toolDefinition({
          name: "getWeather",
          description: "Get the weather for a city",
          inputSchema: z.object({ city: z.string() }),
        }).server(async ({ city }) => ({ temp: 72, city }));
        const { messages, systemPrompts, tools } = convertInputToTanStackAI(input);
        // @ts-expect-error Doc sample omits `threadId`, which @tanstack/ai 1.7 types require (README known issues).
        return chat({
          adapter: openaiText("gpt-6-luna"),
          messages,
          systemPrompts,
          tools: [...tools, getWeather],
          abortController,
        });
      },
    }),

    "router-custom-tools": new BuiltInAgent({
      type: "custom",
      factory: async function* () {
        const messageId = crypto.randomUUID();
        const toolCallId = crypto.randomUUID();

        // The LLM decides to call a tool
        yield {
          type: EventType.TOOL_CALL_START,
          parentMessageId: messageId,
          toolCallId,
          toolCallName: "getWeather",
        } as BaseEvent;

        yield {
          type: EventType.TOOL_CALL_ARGS,
          toolCallId,
          delta: JSON.stringify({ city: "San Francisco" }),
        } as BaseEvent;

        yield {
          type: EventType.TOOL_CALL_END,
          toolCallId,
        } as BaseEvent;

        // Execute the tool and return the result
        yield {
          type: EventType.TOOL_CALL_RESULT,
          role: "tool",
          messageId: crypto.randomUUID(),
          toolCallId,
          content: JSON.stringify({ temp: 72, city: "San Francisco" }),
        } as BaseEvent;

        // Text response after the tool call
        yield {
          type: EventType.TEXT_MESSAGE_CHUNK,
          role: "assistant",
          messageId,
          delta: "The weather in San Francisco is 72°F.",
        } as BaseEvent;
      },
    }),

    // ── With Reasoning ─────────────────────────────────────────────────────
    "router-aisdk-reasoning": new BuiltInAgent({
      type: "aisdk",
      factory: ({ input, abortSignal }) =>
        streamText({
          model: anthropic("claude-sonnet-4-6"),
          providerOptions: {
            anthropic: {
              thinking: { type: "adaptive" },
              effort: "high",
            },
          },
          messages: convertMessagesToVercelAISDKMessages(input.messages),
          abortSignal,
        }),
    }),

    "router-tanstack-reasoning": new BuiltInAgent({
      type: "tanstack",
      factory: ({ input, abortController }) => {
        const { messages, systemPrompts } = convertInputToTanStackAI(input);
        // Doc sample omits `threadId` (required by @tanstack/ai 1.7 types); the
        // error is reported on `thinking` below, which these types also reject.
        return chat({
          adapter: anthropicText("claude-sonnet-4-6"),
          messages,
          systemPrompts,
          modelOptions: {
            // @ts-expect-error `thinking` is not in @tanstack/ai-anthropic 1.2 modelOptions types (README known issues).
            thinking: { type: "adaptive", display: "summarized" },
          },
          abortController,
        });
      },
    }),

    // ── With System Prompt, Context, and State ─────────────────────────────
    "router-aisdk-context": new BuiltInAgent({
      type: "aisdk",
      factory: ({ input, abortSignal }) => {
        const systemParts: string[] = ["You are a helpful assistant."];

        if (input.context?.length) {
          for (const ctx of input.context) {
            systemParts.push(`${ctx.description}:\n${ctx.value}`);
          }
        }

        if (input.state && Object.keys(input.state).length > 0) {
          systemParts.push(`Application State:\n${JSON.stringify(input.state, null, 2)}`);
        }

        const messages = convertMessagesToVercelAISDKMessages(input.messages);
        messages.unshift({ role: "system", content: systemParts.join("\n\n") });

        return streamText({
          model: openai("gpt-6-luna"),
          messages,
          abortSignal,
        });
      },
    }),

    "router-tanstack-context": new BuiltInAgent({
      type: "tanstack",
      factory: ({ input, abortController }) => {
        const { messages, systemPrompts } = convertInputToTanStackAI(input);
        systemPrompts.unshift("You are a helpful assistant.");
        // @ts-expect-error Doc sample omits `threadId`, which @tanstack/ai 1.7 types require (README known issues).
        return chat({
          adapter: openaiText("gpt-6-luna"),
          messages,
          systemPrompts,
          abortController,
        });
      },
    }),

    // ── With forwardedProps ────────────────────────────────────────────────
    "router-aisdk-forwarded": new BuiltInAgent({
      type: "aisdk",
      factory: ({ input, abortSignal }) => {
        const props = (input.forwardedProps ?? {}) as Record<string, unknown>;

        const model = props.model === "openai/gpt-6-luna" ? openai("gpt-6-luna") : openai("gpt-6-luna");

        const temperature =
          typeof props.temperature === "number" && props.temperature >= 0 && props.temperature <= 1
            ? props.temperature
            : 0.7;

        return streamText({
          model,
          temperature,
          messages: convertMessagesToVercelAISDKMessages(input.messages),
          abortSignal,
        });
      },
    }),

    "router-tanstack-forwarded": new BuiltInAgent({
      type: "tanstack",
      factory: ({ input, abortController }) => {
        const props = (input.forwardedProps ?? {}) as Record<string, unknown>;
        const { messages, systemPrompts } = convertInputToTanStackAI(input);

        const adapter =
          props.model === "anthropic/claude-sonnet-4-6" ? anthropicText("claude-sonnet-4-6") : openaiText("gpt-6-luna");

        const modelOptions: Record<string, unknown> = {};
        if (typeof props.temperature === "number" && props.temperature >= 0 && props.temperature <= 1)
          modelOptions.temperature = props.temperature;

        // @ts-expect-error Doc sample omits `threadId`, which @tanstack/ai 1.7 types require (README known issues).

        return chat({
          adapter,
          messages,
          systemPrompts,
          modelOptions,
          abortController,
        });
      },
    }),
  };
}
