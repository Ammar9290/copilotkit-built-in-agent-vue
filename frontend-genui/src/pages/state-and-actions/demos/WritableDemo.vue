<!-- ADDED (harness): the page shows no provider for this catalog; a provider and a chat around it. -->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import ChatFill from "../../../subpages/ChatFill.vue";
import { checkoutUI } from "../writable/checkout-ui";
</script>

<template>
  <CopilotKitProvider runtime-url="/api/copilotkit" :generativeUI="{ ui: checkoutUI }">
    <ChatFill />
  </CopilotKitProvider>
</template>
