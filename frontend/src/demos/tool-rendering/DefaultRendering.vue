<script setup lang="ts">
// Tool Call Rendering › Default tool rendering (zero-config)
// (doc file: src/components/AgentExperience.vue). The doc renders
// <CopilotChat /> on `default`; `agentId` is added so the page can point it
// at the agent that actually has the weather tool.
import { CopilotChat, useDefaultRenderTool } from "@copilotkit/vue/v2";

defineProps<{ agentId: string }>();

useDefaultRenderTool();
</script>

<template><CopilotChat :agent-id="agentId" /></template>
