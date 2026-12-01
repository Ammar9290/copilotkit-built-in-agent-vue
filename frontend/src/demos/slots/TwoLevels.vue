<script setup lang="ts">
// Slots › Nested Slots › Two levels deep.
import { CopilotChat, CopilotChatAssistantMessage, CopilotChatMessageView } from "@copilotkit/vue/v2";
import CustomToolbarAction from "./CustomToolbarAction.vue";
</script>

<template>
  <CopilotChat>
    <template #message-view="{ messages, isRunning }">
      <CopilotChatMessageView :messages="messages" :is-running="isRunning">
        <template #assistant-message="assistantProps">
          <CopilotChatAssistantMessage v-bind="assistantProps">
            <template #toolbar-items>
              <CustomToolbarAction />
            </template>
          </CopilotChatAssistantMessage>
        </template>
      </CopilotChatMessageView>
    </template>
  </CopilotChat>
</template>
