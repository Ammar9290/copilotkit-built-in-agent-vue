<script setup lang="ts">
// Slots › Tailwind Classes.
import { CopilotChat, CopilotChatMessageView } from "@copilotkit/vue/v2";
</script>

<template>
  <CopilotChat>
    <template #message-view="{ messages, isRunning }">
      <CopilotChatMessageView
        class="rounded-xl bg-gray-50 p-4 dark:bg-gray-900"
        :messages="messages"
        :is-running="isRunning"
      />
    </template>
  </CopilotChat>
</template>
