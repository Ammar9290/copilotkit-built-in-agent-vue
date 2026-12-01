<script setup lang="ts">
// Threads Drawer › Control the thread id yourself
// (doc file: src/components/ControlledChat.vue). Unchanged, apart from the
// harness line that prints the current id.
import { ref } from "vue";
import {
  CopilotChat,
  CopilotChatConfigurationProvider,
  CopilotThreadsDrawer,
} from "@copilotkit/vue/v2";

const threadId = ref<string>(crypto.randomUUID());
const selectThread = (id: string) => {
  threadId.value = id;
};
const startNewConversation = () => {
  threadId.value = crypto.randomUUID();
};
</script>

<template>
  <CopilotChatConfigurationProvider :thread-id="threadId">
    <CopilotThreadsDrawer
      :on-thread-select="selectThread"
      :on-new-thread="startNewConversation"
    />
    <button type="button" @click="startNewConversation">
      New conversation
    </button>
    <p class="text-xs text-slate-500" data-testid="controlled-thread-id">harness: threadId = {{ threadId }}</p>
    <CopilotChat />
  </CopilotChatConfigurationProvider>
</template>
