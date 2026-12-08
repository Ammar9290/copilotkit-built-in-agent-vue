<!-- ADDED (harness): The variables › theme.ts, used by the page's provider line in place of its inline theme. -->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import { standardUI } from "@copilotkit/vue/v2/generative-ui";
import ChatFill from "../../../subpages/ChatFill.vue";
import { theme } from "../theme";
</script>

<template>
  <CopilotKitProvider runtime-url="/api/copilotkit" :generativeUI="{ ui: standardUI, theme }">
    <ChatFill />
  </CopilotKitProvider>
</template>
