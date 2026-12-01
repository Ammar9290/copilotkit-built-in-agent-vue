<script setup lang="ts">
/**
 * Model Selection / Advanced Configuration › Overridable properties.
 *
 * The doc's frontend sample is React:
 *   <CopilotKitProvider runtimeUrl="/api/copilotkit" properties={{ model: "anthropic:claude-sonnet-4-6" }}>
 * This is its Vue form: `:properties` on a CopilotKitProvider of its own,
 * wrapping the chat for the overridable agent.
 */
import { CopilotChat, CopilotKitProvider } from "@copilotkit/vue/v2";
import { RUNTIME_URL } from "@/config";

defineProps<{ agentId: string; properties: Record<string, unknown> }>();
</script>

<template>
  <CopilotKitProvider
    :runtime-url="RUNTIME_URL"
    :properties="properties"
  >
    <CopilotChat :agent-id="agentId" />
  </CopilotKitProvider>
</template>
