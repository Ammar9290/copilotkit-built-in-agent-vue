<script setup lang="ts">
// Headless UI › Complete example (doc file: RenderedMessages.vue). Only the
// bubble styles are added.
import { computed } from "vue";
import {
  CopilotChatAssistantMessage,
  CopilotChatMessageView,
  CopilotChatUserMessage,
  useAgent,
} from "@copilotkit/vue/v2";

const { agent } = useAgent({ agentId: "my-agent" });
const messages = computed(() => agent.value?.messages ?? []);
const isRunning = computed(() => agent.value?.isRunning ?? false);
</script>

<template>
  <CopilotChatMessageView :messages="messages" :is-running="isRunning">
    <template #assistant-message="assistantProps">
      <article class="assistant-bubble">
        <CopilotChatAssistantMessage v-bind="assistantProps" />
      </article>
    </template>
    <template #user-message="userProps">
      <article class="user-bubble">
        <CopilotChatUserMessage v-bind="userProps" />
      </article>
    </template>
  </CopilotChatMessageView>
</template>

<style scoped>
.assistant-bubble {
  border-left: 3px solid #10b981;
  padding-left: 0.5rem;
}
.user-bubble {
  border-right: 3px solid #6366f1;
  padding-right: 0.5rem;
}
</style>
