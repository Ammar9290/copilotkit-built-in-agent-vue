/**
 * Tool Call Rendering (https://docs.copilotkit.ai/vue/built-in-agent/generative-ui/tool-rendering).
 *
 * The page's "backend tool definition" is a TanStack AI tool named `weather`
 * (file `src/lib/factory/server-tools.ts`), while every frontend sample
 * renders `get_weather`. The tool is copied unchanged, so the per-tool
 * `get_weather` renderer is expected NOT to match; see the README known issues.
 *
 * The page does not show the agent that hosts the tool. A TanStack tool only
 * runs inside a TanStack factory, so the host is the factory from the
 * "Use any model router" page's TanStack "With Tools" tab.
 */
import { z } from "zod";
import { chat, toolDefinition } from "@tanstack/ai";
import { openaiText } from "@tanstack/ai-openai";
import { BuiltInAgent, convertInputToTanStackAI, defineTool } from "@copilotkit/runtime/v2";
import { MODEL } from "./basics.js";

// --- copied from the doc: src/lib/factory/server-tools.ts -------------------
export const weatherTool = toolDefinition({
  name: "weather",
  description: "Get current weather for a city",
  inputSchema: z.object({
    city: z.string(),
  }),
}).server(async ({ city }) => ({
  city,
  tempF: 72,
  condition: "Partly cloudy",
  humidity: 0.45,
}));
// ---------------------------------------------------------------------------

export function generativeUiAgents() {
  return {
    "tool-rendering": new BuiltInAgent({
      type: "tanstack",
      factory: ({ input, abortController }) => {
        const { messages, systemPrompts, tools } = convertInputToTanStackAI(input);
        // @ts-expect-error Doc sample omits `threadId`, which @tanstack/ai 1.7 types require (README known issues).
        return chat({
          adapter: openaiText("gpt-6-luna"),
          messages,
          systemPrompts,
          tools: [...tools, weatherTool],
          abortController,
        });
      },
    }),

    // Harness only, NOT from the doc: a config-mode agent whose server tool
    // is named `get_weather` (Server Tools page pattern). The doc's own
    // backend above fails (TanStack `threadId`) and uses a different name,
    // so without this the frontend renderers could not be exercised at all.
    "tool-rendering-harness": new BuiltInAgent({
      model: MODEL,
      maxSteps: 3,
      tools: [
        defineTool({
          name: "get_weather",
          description: "Get current weather for a city",
          parameters: z.object({ city: z.string() }),
          execute: async ({ city }) => ({ city, tempF: 72, condition: "Partly cloudy", humidity: 0.45 }),
        }),
        defineTool({
          name: "get_air_quality",
          description: "Get the air quality index for a city",
          parameters: z.object({ city: z.string() }),
          execute: async ({ city }) => ({ city, aqi: 42, category: "Good" }),
        }),
      ],
    }),
  };
}
