<script setup lang="ts">
/**
 * Harness: makes every tool call visible in the chat with CopilotKit's
 * built-in wildcard renderer (useDefaultRenderTool, from the Tool Call
 * Rendering page). Backend-page demos mount it so server and MCP tool calls,
 * which render nothing by default, can be seen and recorded.
 */
import { useDefaultRenderTool } from "@copilotkit/vue/v2";

useDefaultRenderTool();
</script>

<template>
  <span hidden />
</template>
