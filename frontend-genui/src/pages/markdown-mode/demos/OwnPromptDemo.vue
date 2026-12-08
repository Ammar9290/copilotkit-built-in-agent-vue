<!-- Markdown mode › Build your own prompt (Vue tab): the provider, verbatim; the closing tag and chat are harness. -->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import { standardUI } from "@copilotkit/vue/v2/generative-ui"; // ADDED: as in the page's App.vue
import ChatFill from "../../../subpages/ChatFill.vue"; // ADDED (harness)
</script>

<template>
<CopilotKitProvider
  runtime-url="/api/copilotkit"
  :generativeUI="{ ui: standardUI, transport: 'markdown', sendContext: false }"
>
    <ChatFill />
  </CopilotKitProvider>
</template>
