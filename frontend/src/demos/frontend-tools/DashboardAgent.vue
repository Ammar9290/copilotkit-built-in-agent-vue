<script setup lang="ts">
// Frontend Tools (doc file: src/components/DashboardAgent.vue). Unchanged
// except styling: wrapper classes give the chat a height, and the filter line
// gets a contrasting background and value badge so it reads in dark mode.
import { ref } from "vue";
import { z } from "zod";
import { CopilotChat, useFrontendTool } from "@copilotkit/vue/v2";

const severity = ref("all");

useFrontendTool(
  {
    name: "filter_incidents",
    description: "Filter the visible incident list by severity.",
    parameters: z.object({
      severity: z.enum(["all", "sev1", "sev2", "sev3"]),
    }),
    handler: async ({ severity: nextSeverity }) => {
      severity.value = nextSeverity;
      return { applied: true, severity: nextSeverity };
    },
  },
  [severity],
);
</script>

<template>
  <div class="flex h-full flex-col">
    <p class="border-b border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100" data-testid="current-filter">Current filter: <span class="rounded bg-indigo-600 px-2 py-0.5 font-semibold text-white">{{ severity }}</span></p>
    <div class="min-h-0 flex-1"><CopilotChat /></div>
  </div>
</template>
