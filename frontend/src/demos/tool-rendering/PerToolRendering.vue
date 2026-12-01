<script setup lang="ts">
// Tool Call Rendering › Per-tool renderers, step 2
// (doc file: src/components/AgentExperience.vue). `agentId` added, as in
// DefaultRendering.vue.
import { z } from "zod";
import { CopilotChat, useDefaultRenderTool, useRenderTool } from "@copilotkit/vue/v2";
import WeatherToolCard from "./WeatherToolCard.vue";

defineProps<{ agentId: string }>();

useRenderTool({
  name: "get_weather",
  parameters: z.object({ city: z.string() }),
  // Doc-vs-types: the render type wants a component that accepts every
  // render prop (name, toolCallId, …); the doc's WeatherToolCard declares
  // only parameters/status/result. The cast only makes it compile.
  render: WeatherToolCard as never,
});

useDefaultRenderTool(); // wildcard fallback for every other tool
</script>

<template><CopilotChat :agent-id="agentId" /></template>
