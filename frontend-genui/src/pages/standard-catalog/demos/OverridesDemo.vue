<!-- ADDED (harness): the page shows no provider for this appUI; this is the page's provider line with
     appUI in place of standardUI. -->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import ChatFill from "../../../subpages/ChatFill.vue";
import { appUI } from "../overrides";
</script>

<template>
  <CopilotKitProvider runtime-url="/api/copilotkit" :generativeUI="{ ui: appUI }">
    <ChatFill />
  </CopilotKitProvider>
</template>
