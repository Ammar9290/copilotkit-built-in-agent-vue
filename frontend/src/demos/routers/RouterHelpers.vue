<script setup lang="ts">
/**
 * Harness inputs for the factory-mode examples:
 *  - With Tools: a frontend tool (`set_page_color`) for
 *    convertToolsToVercelAITools / convertInputToTanStackAI to pass through.
 *  - With System Prompt, Context, and State: a context entry the factory
 *    adds to its system prompt.
 */
import { ref } from "vue";
import { z } from "zod";
import { useAgentContext, useFrontendTool } from "@copilotkit/vue/v2";

const color = ref("white");

useFrontendTool({
  name: "set_page_color",
  description: "Set the demo page's background color (a CSS color name).",
  parameters: z.object({ color: z.string() }),
  handler: async ({ color: next }) => {
    color.value = next;
    return { applied: true, color: next };
  },
});

useAgentContext({ description: "Active workspace", value: "northstar" });
</script>

<template>
  <span class="inline-flex items-center gap-1" data-testid="page-color">
    page color: <span class="inline-block h-3 w-3 rounded border border-slate-400" :style="{ background: color }" /> {{ color }}
  </span>
</template>
