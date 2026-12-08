<!-- Transports › Tool transport: the runtime option generativeUI: true (backend/server.ts, /api/copilotkit-genui-transports). The provider line is the Tool transport one. -->
<script setup lang="ts">
import { CopilotKitProvider } from "@copilotkit/vue/v2";
import { standardUI } from "@copilotkit/vue/v2/generative-ui"; // ADDED: the page's import (shown in the React tab only)
import ChatFill from "../../subpages/ChatFill.vue"; // ADDED (harness)
</script>

<template>
<!-- CHANGED: runtime-url points at the generativeUI: true runtime (backend/server.ts) -->
<CopilotKitProvider runtime-url="/api/copilotkit-genui-transports" :generativeUI="{ ui: standardUI }">
    <ChatFill />
  </CopilotKitProvider>
</template>
