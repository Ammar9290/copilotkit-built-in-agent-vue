<!-- ADDED (harness): the page shows no provider for this catalog; a provider and a chat around it. -->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import ChatFill from "../../../subpages/ChatFill.vue";
import { plansUI } from "../event/plans-ui";
</script>

<template>
  <CopilotKitProvider runtime-url="/api/copilotkit" :generativeUI="{ ui: plansUI }">
    <ChatFill />
  </CopilotKitProvider>
</template>
