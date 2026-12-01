<script setup lang="ts">
// Copilot Runtime › Connecting to an AG-UI agent directly (doc file:
// src/App.vue). The doc's URL is the placeholder https://my-agent.example.com;
// here it is the stand-in remote AG-UI server on :8000. <YourApp /> becomes
// a CopilotChat for that agent.
import { HttpAgent } from "@ag-ui/client";
import { CopilotChat, CopilotKitProvider } from "@copilotkit/vue/v2";
import { REMOTE_AGUI_URL } from "@/lib/harness";

const myAgent = new HttpAgent({
  url: REMOTE_AGUI_URL,
});
</script>

<template>
  <CopilotKitProvider :agents__unsafe_dev_only="{ 'my-agent': myAgent }">
    <CopilotChat agent-id="my-agent" />
  </CopilotKitProvider>
</template>
