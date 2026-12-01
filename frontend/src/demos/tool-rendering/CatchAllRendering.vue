<script setup lang="ts">
// Tool Call Rendering › Custom catch-all. `agentId` added, as in DefaultRendering.vue.
import { CopilotChat, useDefaultRenderTool } from "@copilotkit/vue/v2";
import BrandedToolCard from "./BrandedToolCard.vue";

defineProps<{ agentId: string }>();

useDefaultRenderTool({ render: BrandedToolCard });
</script>

<template><CopilotChat :agent-id="agentId" /></template>
