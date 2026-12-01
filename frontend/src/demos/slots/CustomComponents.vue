<script setup lang="ts">
// Slots › Custom Components.
import { CopilotChat } from "@copilotkit/vue/v2";
import CustomMessageView from "./CustomMessageView.vue";
</script>

<template>
  <CopilotChat>
    <template #message-view="{ messages, isRunning }">
      <CustomMessageView :messages="messages" :is-running="isRunning" />
    </template>
  </CopilotChat>
</template>
