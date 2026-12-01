<script setup lang="ts">
// Slots › Nested Slots › Three levels deep. The doc shows only the inner
// <CopilotChatAssistantMessage> part; it sits inside the two-level nesting.
import { ref } from "vue";
import { CopilotChat, CopilotChatAssistantMessage, CopilotChatMessageView } from "@copilotkit/vue/v2";

// Harness: count copies so the test can see the imperative action ran.
const copies = ref(0);
</script>

<template>
  <CopilotChat>
    <template #message-view="{ messages, isRunning }">
      <CopilotChatMessageView :messages="messages" :is-running="isRunning">
        <template #assistant-message="assistantProps">
          <CopilotChatAssistantMessage v-bind="assistantProps">
            <template #copy-button="{ onCopy }">
              <button type="button" data-testid="copy-response" @click="onCopy(); copies++">Copy response</button>
            </template>
          </CopilotChatAssistantMessage>
        </template>
      </CopilotChatMessageView>
    </template>
  </CopilotChat>
  <p class="px-4 pb-2 text-xs text-slate-500" data-testid="copy-count">harness: onCopy called {{ copies }}×</p>
</template>
