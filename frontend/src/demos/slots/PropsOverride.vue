<script setup lang="ts">
// Slots › Props Override.
import { CopilotChat, CopilotChatMessageView } from "@copilotkit/vue/v2";
</script>

<template>
  <CopilotChat>
    <template #message-view="slotProps">
      <CopilotChatMessageView
        v-bind="slotProps"
        class="my-custom-messages"
        data-testid="message-view"
      />
    </template>
  </CopilotChat>
</template>

<style scoped>
:deep(.my-custom-messages) {
  outline: 2px dashed #6366f1;
  outline-offset: -6px;
}
</style>
