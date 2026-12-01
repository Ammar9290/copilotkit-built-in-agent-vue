<script setup lang="ts">
// Threads Drawer › Add your own "New conversation" button
// (doc file: src/components/NewConversationButton.vue). Unchanged.
import { useCopilotChatConfiguration } from "@copilotkit/vue/v2";

const configuration = useCopilotChatConfiguration();

function startNewConversation() {
  configuration.value?.startNewThread();
}
</script>

<template>
  <button type="button" @click="startNewConversation">New conversation</button>
</template>
