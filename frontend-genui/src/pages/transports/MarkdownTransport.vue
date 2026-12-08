<!-- Transports › Markdown transport (Vue tab): the provider line, verbatim; the closing tag and chat are harness. -->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import { standardUI } from "@copilotkit/vue/v2/generative-ui"; // ADDED: the page's import (shown in the React tab only)
import ChatFill from "../../subpages/ChatFill.vue"; // ADDED (harness)
</script>

<template>
<CopilotKitProvider runtime-url="/api/copilotkit" :generativeUI="{ ui: standardUI, transport: 'markdown' }">
    <ChatFill />
  </CopilotKitProvider>
</template>
